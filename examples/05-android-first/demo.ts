import { fixedAndroid, simulate } from './experiment.ts';

function report(label: string, result: Awaited<ReturnType<typeof simulate>>) {
  const { calls, registration } = result;
  console.log(label);
  console.log('  확인 순서  ' + calls.join(' → '));
  console.log('  등록 정보  ' + JSON.stringify(registration));
}

report('모의 iOS · 등록 정보를 Android로 고정', await simulate('ios', {}, fixedAndroid));
report('모의 iOS · 예제 기본 함수 사용', await simulate('ios'));
report('모의 Android · 공지 채널만 차단', await simulate('android', { channelEnabled: false }));
report('모의 Android · 앱 전체 차단', await simulate('android', { appEnabled: false }));
console.log('실제 기기 등록 및 푸시 발송은 하지 않았습니다.');
