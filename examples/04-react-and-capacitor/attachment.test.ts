import assert from 'node:assert/strict';
import test from 'node:test';
import { member, prepare } from './experiment.ts';

const opened = '열기 요청 cache/이번 달 발제문.pdf';
const discarded = '정리 cache/이번 달 발제문.pdf';

test('전송이 끝난 뒤 한 번만 열기를 요청하고 공지 조회수는 그대로 둔다', async () => {
  const { reader, notice, events, transfer } = prepare();
  const pending = reader.openAttachment();
  assert.equal(reader.busy, true);
  assert.deepEqual(events, ['전송 시작']);
  transfer.resolve();
  assert.equal(await pending, 'requested');
  assert.deepEqual(events, ['전송 시작', '전송 완료', opened]);
  assert.equal(reader.busy, false);
  assert.equal(notice.views.length, 8);
  assert.equal(notice.readers.size, 8);
});

for (const [label, next] of [
  ['로그아웃', null],
  ['다른 회원 로그인', 'reader-9'],
  ['같은 회원 재로그인', member],
] as const) {
  test(label + ' 후 도착한 파일은 정리하고 열지 않는다', async () => {
    const { reader, events, transfer } = prepare();
    const pending = reader.openAttachment();
    reader.logout();
    if (next) reader.login(next);
    transfer.resolve();
    assert.equal(await pending, 'stale');
    assert.deepEqual(events, ['전송 시작', '전송 완료', discarded]);
    assert.equal(reader.busy, false);
  });
}

test('목록을 볼 때는 공개됐던 공지도 요청 전에 비공개가 되면 받을 수 없다', async () => {
  const { reader, events, notice } = prepare();
  notice.published = false;
  assert.equal(await reader.openAttachment(), 'denied');
  assert.deepEqual(events, []);
});

test('공지는 그대로여도 회원이 열람 대상에서 빠지면 전송하지 않는다', async () => {
  const { reader, events, notice } = prepare();
  notice.members = notice.members.filter(id => id !== member);
  assert.equal(await reader.openAttachment(), 'denied');
  assert.deepEqual(events, []);
});

test('로그아웃한 상태로 누르면 전송을 시작하지 않는다', async () => {
  const { reader, events } = prepare();
  reader.logout();
  assert.equal(await reader.openAttachment(), 'signed-out');
  assert.deepEqual(events, []);
});

test('전송 중 다시 눌러도 파일을 한 번만 받는다', async () => {
  const { reader, events, transfer } = prepare();
  const first = reader.openAttachment();
  assert.equal(await reader.openAttachment(), 'busy');
  transfer.resolve();
  assert.equal(await first, 'requested');
  assert.deepEqual(events, ['전송 시작', '전송 완료', opened]);
});

test('전송에 실패하면 버튼을 다시 누를 수 있고 열기 요청은 없다', async () => {
  const { reader, events, transfer } = prepare();
  const pending = reader.openAttachment();
  transfer.reject(new Error('연결 끊김'));
  await assert.rejects(pending, /연결 끊김/);
  assert.equal(reader.busy, false);
  assert.deepEqual(events, ['전송 시작']);
});
