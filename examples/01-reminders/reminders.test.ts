import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deliverySummary, sendReminders, unreadMembers } from './reminders.ts';

const members = Array.from({ length: 10 }, (_, i) => `r${i + 1}`);
const notice = { members, readers: members.slice(0, 7) };
const accept = (id: string) => ({ accepted: true as const, messageId: 'new/' + id });

test('10명 중 읽은 7명을 제외한 3명에게만 요청한다', () => {
  const calls: string[] = [];
  sendReminders(unreadMembers(notice), notice, id => {
    calls.push(id);
    return accept(id);
  });
  assert.deepEqual(calls, ['r8', 'r9', 'r10']);
});

test('서버가 3건을 수락했어도 수신 증거가 없으면 모두 미확인이다', () => {
  const attempts = sendReminders(unreadMembers(notice), notice, accept);
  assert.deepEqual(deliverySummary(attempts, []), {
    requested: 3, accepted: 3, rejected: 0, confirmed: 0, unconfirmed: 3,
  });
});

test('대상 선정 후 한 명이 읽으면 발송 시 두 명만 남는다', () => {
  const current = { members, readers: [...notice.readers, 'r9'] };
  const attempts = sendReminders(unreadMembers(notice), current, accept);
  assert.deepEqual(attempts.map(a => a.memberId), ['r8', 'r10']);
});

test('탈퇴한 회원과 선정 이후 가입한 회원은 이번 발송 대상에서 제외한다', () => {
  const current = { ...notice, members: [...members.slice(0, 9), 'r11'] };
  const attempts = sendReminders(unreadMembers(notice), current, accept);
  assert.deepEqual(attempts.map(a => a.memberId), ['r8', 'r9']);
});

test('명단과 후보에 중복이 있어도 한 번씩만 요청한다', () => {
  const current = { members: ['r1', 'r1', 'r2'], readers: [] };
  assert.deepEqual(unreadMembers(current), ['r1', 'r2']);
  const attempts = sendReminders(['r1', 'r1', 'r2'], current, accept);
  assert.deepEqual(attempts.map(a => a.memberId), ['r1', 'r2']);
});

test('모두 읽었다면 발송 함수를 호출하지 않는다', () => {
  const current = { members, readers: members };
  const attempts = sendReminders(unreadMembers(notice), current, () => assert.fail('unexpected send'));
  assert.deepEqual(attempts, []);
});

test('중복 수신 기록과 같은 회원의 이전 메시지는 확인 건수를 늘리지 않는다', () => {
  const attempts = sendReminders(unreadMembers(notice), notice, accept);
  const receipts = ['new/r8', 'new/r8', 'old/r9', 'other/r1'];
  assert.deepEqual(deliverySummary(attempts, receipts), {
    requested: 3, accepted: 3, rejected: 0, confirmed: 1, unconfirmed: 2,
  });
});

test('서버 거절과 수신 미확인을 구분한다', () => {
  const attempts = sendReminders(unreadMembers(notice), notice,
    id => id === 'r9' ? { accepted: false } : accept(id));
  assert.deepEqual(deliverySummary(attempts, ['new/r8', 'new/r9']), {
    requested: 3, accepted: 2, rejected: 1, confirmed: 1, unconfirmed: 1,
  });
});

test('수신이 모두 확인돼도 공지 읽음 기록은 바뀌지 않는다', () => {
  const attempts = sendReminders(unreadMembers(notice), notice, accept);
  const summary = deliverySummary(attempts, ['new/r8', 'new/r9', 'new/r10']);
  assert.equal(summary.confirmed, 3);
  assert.equal(summary.unconfirmed, 0);
  assert.deepEqual(unreadMembers(notice), ['r8', 'r9', 'r10']);
});
