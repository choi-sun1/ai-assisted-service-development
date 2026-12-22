import { deliverySummary, sendReminders, unreadMembers } from './reminders.ts';

const members = Array.from({ length: 10 }, (_, i) => `reader-${i + 1}`);
const notice = { members, readers: members.slice(0, 7) };
const candidates = unreadMembers(notice);
const attempts = sendReminders(candidates, notice, memberId => ({
  accepted: true,
  messageId: `demo-1/${memberId}`,
}));

console.log('독서모임 공지 | 회원 10명 · 읽음 7명');
console.log('재알림 대상:', attempts.map(a => a.memberId).join(', '));

function report(label: string, receipts: string[]) {
  const s = deliverySummary(attempts, receipts);
  console.log(
    `${label} | 요청 ${s.requested} · 수락 ${s.accepted} · 거절 ${s.rejected}` +
    ` · 수신 확인 ${s.confirmed} · 수신 미확인 ${s.unconfirmed}`,
  );
}

report('모의 서버 응답 직후', []);
report('같은 수신 기록이 두 번 도착', ['demo-1/reader-8', 'demo-1/reader-8']);
report('나머지 수신 기록 도착', ['demo-1/reader-8', 'demo-1/reader-9', 'demo-1/reader-10']);
console.log(`공지 읽음은 여전히 ${notice.readers.length}명입니다.`);
