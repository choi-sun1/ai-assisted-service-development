[← 저장소 첫 화면](../README.md) · [티스토리 5편 바로가기](https://choi-sun1.tistory.com/60) · [구현](../examples/05-android-first/permissions.ts) · [실험 데이터](../examples/05-android-first/experiment.ts) · [데모](../examples/05-android-first/demo.ts) · [테스트 8개](../examples/05-android-first/permissions.test.ts)

# 05 · 아이폰용 앱을 빌드하기 전에 iOS 테스트가 통과했다

9월 28일, Windows 노트북에서 Android 디버그 APK를 만들었다. 그 시점에 연결된 Android 기기는 0대였다. 같은 시기의 코드에는 iOS 알림 권한을 확인하는 테스트도 있었다. 무엇을 어느 기기에서 확인했는지 다시 정리해 봤다.

## 개발 순서와 배포 순서를 따로 정했다

| 시점 | 확인한 내용 | 남은 일 |
| --- | --- | --- |
| 9월 17일 | React 화면 빌드, Android와 iOS 프로젝트에 [Capacitor 동기화](https://capacitorjs.com/docs/v8/basics/workflow) | 운영체제별 빌드와 기기 설치 |
| 9월 28일 | JDK와 Android SDK를 준비해 [디버그 APK 생성](https://developer.android.com/build/building-cmdline?hl=ko) | Android 기기에서 실행, [macOS와 Xcode 환경](https://capacitorjs.com/docs/v8/getting-started/environment-setup)에서 iOS 빌드 |
| 10월 19일 | Android 시험 기기에서 공지 알림을 받고 눌러 해당 글까지 이동 | 다른 사람이 독립적으로 설치하고 사용할 수 있는지 확인 |
| 10월 22~23일 | Android 내부 배포부터 진행하자고 제안하고 다음 날 계획에 반영 | 설치, 실제 사용, 데이터 삭제 없는 업데이트를 확인하고 피드백 반영 |

9월에 Codex가 제안한 순서는 지금 가진 장비에서 수정과 확인을 반복하는 데 유리했다. Android 디버그 앱은 유료 개발자 계정 없이 준비할 수 있었다. 공통 React 화면과 Django API를 고치는 동안 iOS 프로젝트도 유지했다. 대신 아이폰에서만 재현되는 문제를 늦게 발견할 수 있다는 부담이 남았다.

10월에는 다른 사람이 내 노트북이나 USB 연결 없이도 쓸 수 있는지를 첫 배포의 기준으로 잡았다. Android에서 받은 의견 중 공통 화면과 관련된 내용은 iOS에도 반영할 수 있다. 기기별 알림 설정, 실제 푸시 수신과 알림을 누른 뒤의 이동은 각 기기에서 확인해야 한다.

## 9월 코드로 확인한 것

당시 앱은 공통 알림 권한을 확인하고, Android이면 앱 전체 알림과 [공지 채널 설정](https://developer.android.com/develop/ui/compose/notifications/channels?hl=ko)도 조회했다. 9월 28일 버전의 알림 테스트 13개를 별도 환경에서 다시 실행해 모두 통과했다.

모의 iOS 테스트는 Android 채널 생성, 앱 전체 설정 조회, 채널 목록 조회가 각각 0회인지 검사했다. 기기 등록 요청에 권한과 테스트용 값이 포함되는지도 봤다. 그런데 기기 등록 정보를 만드는 부분에는 Android로 고정된 테스트용 함수가 들어 있었다. 요청의 운영체제를 비교하는 항목이 없어서 이 값은 통과 여부에 영향을 주지 않았다.

실제 앱의 등록 함수는 운영체제를 구분하고 있었다. 위 결과만으로 아이폰이 Android로 잘못 등록됐다고 결론 내릴 수 없다. 당시 테스트에서 실행을 생략한 함수를 찾은 것이 이번 검토의 수확이었다.

## 독서모임 8번 회원으로 재현하기

공개용으로 새로 만든 TypeScript 예제다. Node.js 24 이상에서 외부 패키지 없이 실행한다. 기기나 서버에는 연결하지 않는다.

```sh
node examples/05-android-first/demo.ts
node --test examples/05-android-first/permissions.test.ts
```

[모의 기기](../examples/05-android-first/experiment.ts)는 설정을 읽는 순서를 기록한다. [권한 판단 코드](../examples/05-android-first/permissions.ts)에는 등록 정보를 만드는 함수를 교체할 수 있게 해 뒀다. 두 번 모두 입력은 iOS이고 권한은 허용이다.

```ts
const stubbed = await simulate('ios', {}, fixedAndroid);
const normal = await simulate('ios');
```

| 입력과 조건 | 확인 순서 | 권한 판단 | 요청의 운영체제 |
| --- | --- | --- | --- |
| iOS, Android로 고정한 테스트용 함수 | 공통 권한 | 허용 | android |
| iOS, 예제 기본 함수 | 공통 권한 | 허용 | ios |
| Android, 공지 채널만 꺼짐 | 채널 생성 → 공통 권한 → 앱 전체 → 공지 채널 | 차단 | android |
| Android, 앱 전체 알림 꺼짐 | 채널 생성 → 공통 권한 → 앱 전체 | 차단 | android |

위 두 iOS 결과에서 Android 전용 함수를 호출한 횟수는 모두 0회다. 등록 정보까지 검증하려면 기본 함수를 사용한 상태에서 무엇을 보내려고 했는지 확인해야 한다.

```ts
const { registration } = await simulate('ios');
assert.deepEqual(registration, { member: 'reader-8', platform: 'ios', permission: 'allowed' });
```

별도 복사본에서 기본 함수까지 항상 Android라고 적도록 바꿔 [테스트](../examples/05-android-first/permissions.test.ts)를 실행했다. 8개 중 7개는 여전히 통과했고, 위의 등록 요청 검사만 실패했다. 원래 예제에서는 8개 모두 통과한다.

이 예제는 권한을 허용과 차단 두 가지로 단순화했다. 실제 OS 권한 창, 서버 등록 성공, 푸시 전송과 기기 수신은 검증하지 않는다.

## 지금 다시 Codex에 요청한다면

아래 두 요청은 당시 기록을 보고 재구성한 예시다.

> 지금 가진 장비로 공지를 읽는 기능을 어디까지 확인할 수 있을까? 두 프로젝트에 파일을 복사한 결과, 운영체제별 빌드 결과, 휴대폰에서 직접 확인한 결과를 나눠 줘. 한쪽부터 진행하면 어떤 문제를 늦게 발견할 수 있을지도 적어 줘.

> 통과한 iOS 알림 테스트에서 어떤 함수가 휴대폰을 대신했는지 찾아 줘. 권한은 그대로 두고 등록 정보에 들어간 운영체제만 틀리게 하면 어떤 검사가 실패할까? 별도 예제로 확인한 뒤 실제 아이폰에서 확인할 항목은 남겨 줘.
