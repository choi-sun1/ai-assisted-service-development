import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runAppAction, visibleActions, type Action } from './scope.ts';

const grants = (...actions: Action[]) => new Set(actions);
const unexpected = () => assert.fail('실행되면 안 되는 작업');

test('웹메일 권한을 가진 회원도 앱에는 공지와 알림만 보인다', () => {
  const current = grants('notice.read', 'notifications.read', 'mail.read');
  assert.deepEqual(visibleActions(current), ['notice.read', 'notifications.read']);
  assert.ok(current.has('mail.read'), '웹에서 쓰는 권한은 유지한다');
});

test('설문 참여 권한만으로 설문을 만들 수 없다', () => {
  const current = grants('poll.respond');
  assert.deepEqual(visibleActions(current), ['poll.respond']);
  assert.equal(runAppAction('poll.create', () => current, unexpected), 'not-granted');
});

test('같은 회원에게 작성 권한을 주면 설문 작성만 추가된다', () => {
  const current = grants('poll.respond', 'mail.read');
  assert.deepEqual(visibleActions(current), ['poll.respond']);
  current.add('poll.create');
  assert.deepEqual(visibleActions(current), ['poll.respond', 'poll.create']);
});

test('작성 권한을 회수하면 설문 참여와 공지 확인은 그대로 남는다', () => {
  const current = grants('notice.read', 'poll.respond', 'poll.create');
  current.delete('poll.create');
  assert.deepEqual(visibleActions(current), ['notice.read', 'poll.respond']);
});

test('가입 승인과 권한 부여는 운영 권한이 있어도 앱에서 실행되지 않는다', () => {
  const current = grants('poll.create', 'member.approve', 'permission.grant');
  assert.deepEqual(visibleActions(current), ['poll.create']);
  for (const action of ['member.approve', 'permission.grant'] as const) {
    assert.equal(runAppAction(action, () => current, unexpected), 'outside-scope');
  }
});

test('웹에 회비 내역을 추가해도 앱의 목록은 늘지 않는다', () => {
  const current = grants('notice.read');
  const before = visibleActions(current);
  current.add('dues.read');
  assert.deepEqual(visibleActions(current), before);
  assert.equal(runAppAction('dues.read', () => current, unexpected), 'outside-scope');
});

test('권한이 없는 회원에게 기본 작업을 임의로 노출하지 않는다', () => {
  assert.deepEqual(visibleActions(grants()), []);
});

test('설문 작성 화면을 연 뒤 권한이 회수되면 이전 화면에서 제출해도 저장하지 않는다', () => {
  let current = grants('poll.respond', 'poll.create');
  const load = () => current;
  const openScreen = visibleActions(load());
  assert.ok(openScreen.includes('poll.create'));

  current = grants('poll.respond');
  const saved: Action[] = [];
  assert.equal(runAppAction('poll.create', load, action => saved.push(action)), 'not-granted');
  assert.deepEqual(saved, []);
  assert.equal(runAppAction('poll.respond', load, action => saved.push(action)), 'executed');
  assert.deepEqual(saved, ['poll.respond']);
});

test('작성 권한이 유지된 회원의 등록 요청은 한 번 실행한다', () => {
  const current = grants('poll.create');
  const saved: Action[] = [];
  assert.equal(runAppAction('poll.create', () => current, action => saved.push(action)), 'executed');
  assert.deepEqual(saved, ['poll.create']);
});
