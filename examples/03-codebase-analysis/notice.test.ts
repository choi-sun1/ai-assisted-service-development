import test from 'node:test';
import assert from 'node:assert/strict';
import { apiPath, appDetail, makeAppDetail, listNotices, reminderCandidates, webDetail } from './notice.ts';
import { member, noticeId, setup } from './experiment.ts';

// 잘못된 연결 기준을 쓴 비교군. 바뀌는 것은 경로를 고르는 함수뿐이다.
const openUsingRequestPath = makeAppDetail(apiPath);

test('목록만 조회해도 읽음이나 조회 기록이 생기면 안 된다', () => {
  const club = setup();
  const before = structuredClone(club);
  assert.deepEqual(listNotices(club, member), [{ id: 42, read: false }]);
  assert.deepEqual(club, before);
});

test('앱에서 열면 웹 원문에 연결된 알림만 읽음이 된다', () => {
  const club = setup();
  const response = appDetail(club, member, noticeId);
  assert.equal(response?.body, '이번 모임은 일요일 오후 두 시입니다.');
  assert.equal(response?.read, true);
  assert.deepEqual(club.inbox.map(item => [item.href, item.read]), [
    ['/notices/42', true],
    ['/api/notices/42', false],
  ]);
});

test('본문, 알림 개수, 재알림 대상이 같아도 남은 알림은 다를 수 있다', () => {
  const wrong = setup();
  const right = setup();
  const unread = (club: ReturnType<typeof setup>) =>
    club.inbox.filter(item => !item.read).map(item => item.id);
  assert.deepEqual(openUsingRequestPath(wrong, member, noticeId), appDetail(right, member, noticeId));
  assert.equal(unread(wrong).length, unread(right).length);
  assert.deepEqual(reminderCandidates(wrong.notices[0]), ['reader-9', 'reader-10']);
  assert.deepEqual(reminderCandidates(right.notices[0]), ['reader-9', 'reader-10']);
  assert.deepEqual(unread(wrong), ['web']);
  assert.deepEqual(unread(right), ['decoy']);
});

test('재알림은 함께 처리하고 다른 글과 다른 회원의 알림은 남긴다', () => {
  const club = setup();
  const first = club.inbox[0];
  club.inbox.push(
    { ...first, id: 'reminder' },
    { ...first, id: 'other-notice', href: '/notices/420' },
    { ...first, id: 'other-reader', recipient: 'reader-9' },
  );
  appDetail(club, member, noticeId);
  assert.deepEqual(club.inbox.filter(item => item.read).map(item => item.id), ['web', 'reminder']);
  assert.deepEqual(listNotices(club, 'reader-9'), [{ id: 42, read: false }]);
});

test('웹 응답에 이번 열람의 결과가 바로 반영된다', () => {
  const club = setup();
  club.inbox = club.inbox.filter(item => item.id === 'web');
  club.inbox.push({ ...club.inbox[0], id: 'other', recipient: 'reader-9' });
  assert.equal(webDetail(club, member, noticeId)?.unreadCount, 0);
  assert.equal(club.inbox[1].read, false);
});

test('앱에서 읽고 웹에서 다시 열면 조회는 두 번, 새 독자는 한 명이다', () => {
  const club = setup();
  const notice = club.notices[0];
  assert.deepEqual(reminderCandidates(notice), ['reader-8', 'reader-9', 'reader-10']);
  appDetail(club, member, noticeId);
  assert.deepEqual(listNotices(club, member), [{ id: 42, read: true }]);
  assert.equal(webDetail(club, member, noticeId)?.unreadCount, 1);
  assert.equal(notice.views.length, 9);
  assert.equal(notice.views.filter(id => id === member).length, 2);
  assert.equal(notice.readers.size, 8);
  assert.deepEqual(reminderCandidates(notice), ['reader-9', 'reader-10']);
});

for (const denied of ['대상이 아닌 회원', '임시 글', '없는 공지']) {
  test(`${denied}의 경우 웹·앱 모두 본문을 반환하지 않고 기록도 남기지 않는다`, () => {
    const club = setup();
    if (denied === '임시 글') club.notices[0].published = false;
    const actor = denied === '대상이 아닌 회원' ? 'guest' : member;
    const id = denied === '없는 공지' ? 43 : noticeId;
    const before = structuredClone(club);
    assert.equal(appDetail(club, actor, id), null);
    assert.equal(webDetail(club, actor, id), null);
    assert.deepEqual(club, before);
  });
}
