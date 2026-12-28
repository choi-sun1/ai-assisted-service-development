import { apiPath, appDetail, makeAppDetail, reminderCandidates, webDetail } from './notice.ts';
import { member, noticeId, setup } from './experiment.ts';

// 잘못된 연결 기준을 쓴 비교군. 바뀌는 것은 경로를 고르는 함수뿐이다.
const openUsingRequestPath = makeAppDetail(apiPath);

function report(label: string, club: ReturnType<typeof setup>) {
  const notice = club.notices[0];
  const remaining = club.inbox
    .filter(item => item.recipient === member && !item.read)
    .map(item => item.href);
  const candidates = reminderCandidates(notice);
  console.log(
    `${label} | 조회 ${notice.views.length}회 · 읽음 ${notice.readers.size}명` +
    ` | 재알림 대상 ${candidates.length}명 (${candidates.join(', ')})` +
    ` | 미확인 ${remaining.length}건 (${remaining.join(', ')})`,
  );
}

const wrong = setup();
const shared = setup();
report('열기 전', shared);
const one = openUsingRequestPath(wrong, member, noticeId);
const two = appDetail(shared, member, noticeId);
console.log('앱의 두 응답', one, two);
report('요청 주소로 찾으면', wrong);
report('원문 주소로 찾으면', shared);
webDetail(shared, member, noticeId);
report('웹에서 한 번 더 열면', shared);
