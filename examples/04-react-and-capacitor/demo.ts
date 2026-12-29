import { member, prepare } from './experiment.ts';

for (const scenario of ['로그인 유지', '로그아웃', '같은 회원 재로그인', '다른 회원 로그인', '요청 전 공개 중단']) {
  const { reader, notice, events, transfer } = prepare();
  if (scenario === '요청 전 공개 중단') notice.published = false;
  const pending = reader.openAttachment();
  if (reader.busy && scenario !== '로그인 유지') {
    reader.logout();
    if (scenario === '같은 회원 재로그인') reader.login(member);
    if (scenario === '다른 회원 로그인') reader.login('reader-9');
  }
  transfer.resolve();
  const outcome = await pending;
  console.log(`[${scenario}] ${events.join(' → ') || '전송 없음'} (${outcome})`);
}
