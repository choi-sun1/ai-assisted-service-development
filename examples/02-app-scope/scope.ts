// 가상 독서모임에서 웹과 앱이 함께 사용하는 작업 이름이다.
export const labels = {
  'notice.read': '공지 확인',
  'notifications.read': '알림 확인',
  'poll.respond': '설문 참여',
  'poll.create': '설문 작성',
  'mail.read': '웹메일',
  'member.approve': '가입 승인',
  'permission.grant': '권한 부여',
  'dues.read': '회비 내역',
} as const;

export type Action = keyof typeof labels;
type Grants = ReadonlySet<Action>;

// 이번 버전에서 지원하기로 한 작업만 등록한다. 나열 순서가 앱 표시 순서다.
const appScope: ReadonlySet<Action> = new Set<Action>([
  'notice.read',
  'notifications.read',
  'poll.respond',
  'poll.create',
]);

export function visibleActions(grants: Grants): Action[] {
  return [...appScope].filter(action => grants.has(action));
}

// 모의 서버에서 호출한다. 화면을 열 때의 권한은 제출 시점의 근거로 쓰지 않는다.
export function runAppAction(
  action: Action,
  loadCurrentGrants: () => Grants,
  execute: (action: Action) => void,
): 'outside-scope' | 'not-granted' | 'executed' {
  if (!appScope.has(action)) return 'outside-scope';
  if (!loadCurrentGrants().has(action)) return 'not-granted';
  execute(action);
  return 'executed';
}
