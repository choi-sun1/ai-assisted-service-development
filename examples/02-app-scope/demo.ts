import { labels, runAppAction, visibleActions, type Action } from './scope.ts';

const grants = new Set<Action>([
  'notice.read', 'notifications.read', 'poll.respond', 'mail.read',
]);
const saved: Action[] = [];

function show(label: string) {
  const actions = visibleActions(grants);
  console.log(label + ' | ' + actions.map(action => labels[action]).join(' · '));
  return actions;
}

console.log('독서모임 8번 회원 | 웹메일은 세 단계 모두 사용 가능');
show('처음');
grants.add('poll.create');
const openScreen = show('설문 작성 권한 부여');
grants.delete('poll.create');
show('작성 권한 회수 후 다시 조회');

if (openScreen.includes('poll.create')) {
  const result = runAppAction('poll.create', () => grants, action => saved.push(action));
  console.log('열어 둔 화면에서 설문 등록 |', result, '| 저장', saved.length + '건');
}
