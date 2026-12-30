import assert from 'node:assert/strict';
import test from 'node:test';
import { fixedAndroid, simulate } from './experiment.ts';

test('Android에서 모두 허용하면 공지 채널까지 확인한다', async () => {
  const { calls, registration } = await simulate('android');
  assert.deepEqual(calls, ['채널 생성', '공통 권한', '앱 전체', '공지 채널']);
  assert.deepEqual(registration, { member: 'reader-8', platform: 'android', permission: 'allowed' });
});

test('Android에서 공통 권한을 거부하면 추가 설정을 조회하지 않는다', async () => {
  const { calls, registration } = await simulate('android', { permission: false });
  assert.deepEqual(calls, ['채널 생성', '공통 권한']);
  assert.equal(registration.permission, 'blocked');
});

test('앱 전체 알림이 꺼져 있으면 개별 채널을 조회하지 않는다', async () => {
  const { calls, registration } = await simulate('android', { appEnabled: false });
  assert.deepEqual(calls, ['채널 생성', '공통 권한', '앱 전체']);
  assert.equal(registration.permission, 'blocked');
});

test('앱 전체가 허용이어도 공지 채널이 꺼져 있으면 차단으로 처리한다', async () => {
  const { calls, registration } = await simulate('android', { channelEnabled: false });
  assert.equal(calls.at(-1), '공지 채널');
  assert.equal(registration.permission, 'blocked');
});

test('iOS에서는 Android용 설정이 모두 꺼진 조건에도 그 설정을 조회하지 않는다', async () => {
  const { calls, registration } = await simulate('ios', { appEnabled: false, channelEnabled: false });
  assert.deepEqual(calls, ['공통 권한']);
  assert.equal(registration.permission, 'allowed');
});

test('iOS의 공통 권한이 거부되면 차단으로 처리한다', async () => {
  const { calls, registration } = await simulate('ios', { permission: false });
  assert.deepEqual(calls, ['공통 권한']);
  assert.equal(registration.permission, 'blocked');
});

test('등록 정보를 고정해도 공통 권한과 호출 순서의 검사만으로는 구별할 수 없다', async () => {
  const stubbed = await simulate('ios', {}, fixedAndroid);
  const normal = await simulate('ios');
  assert.deepEqual(stubbed.calls, normal.calls);
  assert.equal(stubbed.registration.permission, normal.registration.permission);
  assert.equal(stubbed.registration.platform, 'android');
});

test('모의 iOS가 입력되면 기본 함수가 만든 등록 요청에도 iOS로 적혀 있어야 한다', async () => {
  const { registration } = await simulate('ios');
  assert.deepEqual(registration, { member: 'reader-8', platform: 'ios', permission: 'allowed' });
});
