import { apiPath, webPath, type Club, type Notice } from './notice.ts';

export const member = 'reader-8';
export const noticeId = 42;

export function setup(): Club & { notices: [Notice] } {
  const members = Array.from({ length: 10 }, (_, i) => `reader-${i + 1}`);
  const readers = members.slice(0, 7);
  return {
    notices: [{
      id: noticeId, body: '이번 모임은 일요일 오후 두 시입니다.',
      published: true, members, readers: new Set(readers), views: [...readers],
    }],
    inbox: [
      { id: 'web', recipient: member, href: webPath(noticeId), read: false },
      // 잘못된 연결 기준을 드러내기 위해 테스트에만 넣은 알림이다.
      { id: 'decoy', recipient: member, href: apiPath(noticeId), read: false },
    ],
  };
}
