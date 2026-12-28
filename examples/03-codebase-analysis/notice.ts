import { unreadMembers } from '../01-reminders/reminders.ts';

export interface Notice {
  id: number;
  body: string;
  published: boolean;
  members: readonly string[];
  readers: Set<string>;
  views: string[];
}

export interface InboxItem {
  id: string;
  recipient: string;
  href: string;
  read: boolean;
}

export interface Club {
  notices: Notice[];
  inbox: InboxItem[];
}

export const webPath = (id: number) => `/notices/${id}`;
export const apiPath = (id: number) => `/api/notices/${id}`;

function canRead(notice: Notice, member: string) {
  return notice.published && notice.members.includes(member);
}

export function listNotices(club: Club, member: string) {
  return club.notices
    .filter(notice => canRead(notice, member))
    .map(notice => ({ id: notice.id, read: notice.readers.has(member) }));
}

// 웹과 앱이 공유하는 처리. 요청을 보낸 주소와 알림에 저장된 주소를 구분한다.
function openNotice(club: Club, member: string, id: number, pathFor: typeof webPath) {
  const notice = club.notices.find(item => item.id === id);
  if (!notice || !canRead(notice, member)) return null;

  const target = pathFor(notice.id);
  for (const item of club.inbox) {
    if (item.recipient === member && item.href === target && !item.read) {
      item.read = true;
    }
  }
  notice.views.push(member);
  notice.readers.add(member);
  return notice;
}

export function webDetail(club: Club, member: string, id: number) {
  const notice = openNotice(club, member, id, webPath);
  if (!notice) return null;
  const unread = club.inbox.filter(item => item.recipient === member && !item.read);
  return { body: notice.body, unreadCount: unread.length };
}

// 서버에서 연결 기준을 정한다. 앱이 요청에 알림 주소를 넣어 보내지 않는다.
export function makeAppDetail(pathFor: typeof webPath) {
  return (club: Club, member: string, id: number) => {
    const notice = openNotice(club, member, id, pathFor);
    return notice && { id: notice.id, body: notice.body, read: notice.readers.has(member) };
  };
}

export const appDetail = makeAppDetail(webPath);

export function reminderCandidates(notice: Notice) {
  return unreadMembers({ members: notice.members, readers: [...notice.readers] });
}
