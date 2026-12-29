import { appDetail, listNotices } from '../03-codebase-analysis/notice.ts';
import { setup, member, noticeId } from '../03-codebase-analysis/experiment.ts';
import { createReader, type Attachment, type Device } from './attachment.ts';

export { member };

export function prepare() {
  const club = setup();
  const notice = club.notices[0];
  const pdf = { name: '이번 달 발제문.pdf', bytes: 2048 };
  // 3편에서 8번 회원이 공지를 이미 한 번 열었다.
  appDetail(club, member, noticeId);

  // 가상 서버. 상세 조회를 다시 호출하면 조회 기록이 한 건 더 생긴다.
  function request(reader: string): Attachment | null {
    const allowed = listNotices(club, reader).some(item => item.id === noticeId);
    return allowed ? pdf : null;
  }

  // 기기 대신 호출 내역만 남긴다. 호출자가 전송이 끝날 시점을 결정한다.
  const transfer = Promise.withResolvers<void>();
  const events: string[] = [];
  const device: Device = {
    async receive(file) {
      events.push('전송 시작');
      await transfer.promise;
      events.push('전송 완료');
      return 'cache/' + file.name;
    },
    async discard(path) { events.push('정리 ' + path); },
    async open(path) { events.push('열기 요청 ' + path); },
  };
  const reader = createReader(request, device);
  reader.login(member);
  return { reader, notice, events, transfer };
}
