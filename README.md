# AI와 함께하는 서비스 개발 기록

웹 서비스를 만들던 제가 Codex와 함께 Android 앱을 개발하면서 어떤 판단을 내렸는지 기록합니다. [개발 블로그](https://choi-sun1.tistory.com/)에서 다룬 문제를 작은 TypeScript 예제로 옮겨, 누구나 같은 조건에서 결과를 확인할 수 있게 했습니다.

모든 예제는 공개용으로 새로 작성한 TypeScript 코드와 가상 데이터를 사용합니다. Node.js 24 이상에서 외부 패키지나 계정 없이 실행할 수 있습니다.

## 앱 개발일지 #05 · Android와 iOS를 동시에 개발하지 않기로 한 이유

**아이폰용 앱을 빌드하기 전, Windows 노트북에서 iOS 알림 권한 테스트가 통과했습니다. 어디까지 확인한 걸까요?**

독서모임 8번 회원이 iOS에서 공지 알림을 허용한 상황을 가정했습니다. 기기 등록 정보를 만드는 함수만 바꿔 두 번 실행했습니다.

| 등록 정보를 만드는 방식 | 알림 권한 | Android 전용 함수 호출 | 등록 요청에 적힌 기기 |
| --- | --- | ---: | --- |
| 테스트용 고정 응답 | 허용 | 0회 | Android |
| 입력받은 운영체제 사용 | 허용 | 0회 | iOS |

권한과 호출 횟수만 보면 두 결과는 같습니다. **등록할 기기의 운영체제**까지 검사해야 차이가 드러납니다. Android에서 먼저 설치와 실행을 확인하기로 한 이유와 iOS에 남겨 둔 검증 항목을 함께 정리했습니다.

[티스토리 5편 바로가기](https://choi-sun1.tistory.com/60) · [개발 순서를 정한 과정과 비교 실험](docs/05-android-first.md) · [구현](examples/05-android-first/permissions.ts) · [실험 데이터](examples/05-android-first/experiment.ts) · [데모](examples/05-android-first/demo.ts) · [테스트 8개](examples/05-android-first/permissions.test.ts)

```sh
node examples/05-android-first/demo.ts
node --test examples/05-android-first/permissions.test.ts
```

## 앱 개발일지 #04 · 웹 개발자가 React와 Capacitor로 앱을 만들기로 한 이유

**파일을 누른 사람도 8번 회원, 다운로드가 끝났을 때 로그인한 사람도 8번 회원입니다. 이 파일을 열어도 될까요?**

3편의 독서모임 공지에 PDF를 첨부했습니다. 화면에서 파일을 눌렀을 때의 열람 권한은 서버가 다시 확인합니다. 전송이 끝나고 뷰어를 열기 직전에는 앱이 확인할 일이 한 가지 더 있습니다.

| 전송 중 일어난 일 | 전송 완료 | 뷰어 열기 요청 |
| --- | ---: | ---: |
| 로그인 유지 | 1회 | 1회 |
| 로그아웃 | 1회 | 0회 |
| 로그아웃 후 같은 회원이 다시 로그인 | 1회 | 0회 |

회원 번호만 비교하도록 바꾸니 테스트 9개 중 마지막 상황을 확인하는 한 개만 실패했습니다. **같은 계정으로 돌아와도 이전 로그인에서 시작한 작업은 끝내기로 했습니다.**

[티스토리 4편 바로가기](https://choi-sun1.tistory.com/59) · [기술 선택 과정과 비교 실험](docs/04-react-and-capacitor.md) · [구현](examples/04-react-and-capacitor/attachment.ts) · [실험 데이터](examples/04-react-and-capacitor/experiment.ts) · [데모](examples/04-react-and-capacitor/demo.ts) · [테스트 9개](examples/04-react-and-capacitor/attachment.test.ts)

```sh
node examples/04-react-and-capacitor/demo.ts
node --test examples/04-react-and-capacitor/attachment.test.ts
```

## 앱 개발일지 #03 · Codex에게 코드를 작성하기 전에 기존 프로젝트부터 분석하게 했다

**본문이 열리고 미확인 알림이 두 건에서 한 건으로 줄었습니다. 의도한 알림이 읽음으로 바뀌었을까요?**

독서모임 8번 회원이 앱에서 42번 공지를 열었습니다. 기존 알림에는 웹 원문 주소가 들어 있습니다. 테스트용으로 앱 요청 주소를 넣은 알림을 하나 더 만들어 두고, 알림을 찾는 기준만 바꿔 봤습니다.

| 알림을 찾는 기준 | 미확인 | 남은 알림의 주소 | 재알림 대상 |
| --- | ---: | --- | --- |
| 앱이 요청한 주소로 찾은 경우 | 1건 | `/notices/42` | 9번, 10번 |
| 기존 웹 원문 주소로 찾은 경우 | 1건 | `/api/notices/42` | 9번, 10번 |

첫 번째 경우에는 원래 알림이 그대로 남았습니다. 본문도, 미확인 개수도, 1편의 함수로 구한 재알림 대상도 같습니다. **어떤 알림이 읽음으로 바뀌었는지** 확인해야 차이가 보입니다.

[티스토리 3편 바로가기](https://choi-sun1.tistory.com/57) · [기존 코드 분석 과정과 재구성한 질문](docs/03-codebase-analysis.md) · [구현](examples/03-codebase-analysis/notice.ts) · [실험 데이터](examples/03-codebase-analysis/experiment.ts) · [데모](examples/03-codebase-analysis/demo.ts) · [테스트 9개](examples/03-codebase-analysis/notice.test.ts)

```sh
node examples/03-codebase-analysis/demo.ts
node --test examples/03-codebase-analysis/notice.test.ts
```

## 앱 개발일지 #02 · AI에게 개발을 맡기기 전에 내가 먼저 결정해야 했던 것들

**웹메일을 쓸 수 있는 회원인데 앱에 웹메일 메뉴가 보이면 왜 테스트가 실패할까요?**

1편의 독서모임에서 8번 회원이 이번 달 진행을 맡았습니다. 웹메일은 계속 웹에서 쓰고, 앱에서는 설문 작성 권한만 추가했다가 회수해 봤습니다.

| 시점 | 앱에서 할 수 있는 일 |
| --- | --- |
| 처음 | 공지 확인 · 알림 확인 · 설문 참여 |
| 설문 작성 권한을 받은 뒤 | 공지 확인 · 알림 확인 · 설문 참여 · **설문 작성** |
| 작성 권한을 회수한 뒤 | 공지 확인 · 알림 확인 · 설문 참여 |

이미 열어 둔 작성 화면에서 등록을 누르면 어떻게 될까요? 모의 서버가 현재 권한을 다시 확인해 저장한 설문은 **0건**이었습니다. 다른 설문에는 여전히 참여할 수 있습니다.

[티스토리 2편 바로가기](https://choi-sun1.tistory.com/54) · [판단 과정과 Codex에 다시 할 질문](docs/02-app-scope.md) · [구현](examples/02-app-scope/scope.ts) · [데모](examples/02-app-scope/demo.ts) · [테스트 9개](examples/02-app-scope/scope.test.ts)

```sh
node examples/02-app-scope/demo.ts
node --test examples/02-app-scope/scope.test.ts
```

## 앱 개발일지 #01 · 웹 개발자가 바이브 코딩으로 앱 개발에 도전한 이유

개발을 시작하고 이틀쯤 지나 Codex에 진행률을 물었습니다. 답은 약 75%였습니다. 그때까지 저는 휴대폰에서 앱을 한 번도 실행해 보지 못했습니다.

그 숫자를 어떻게 받아들여야 할지 고민하다가, 푸시 알림 하나만 놓고 질문을 바꿔 봤습니다.

**서버가 재알림 요청 세 건을 모두 수락했다면, 몇 명의 휴대폰에 도착했을까요?**

[티스토리 1편 바로가기](https://choi-sun1.tistory.com/52) · [판단 과정과 Codex에 다시 할 질문](docs/01-why-vibe-coding.md) · [구현](examples/01-reminders/reminders.ts) · [테스트 9개](examples/01-reminders/reminders.test.ts)

### 독서모임 공지로 재현해 보기

모임 회원 10명 중 7명이 공지를 읽었습니다. 남은 3명에게 재알림을 요청한 뒤, 모의 서버의 응답은 그대로 두고 기기에서 보낸 것으로 가정한 수신 기록만 바꿔 봤습니다.

| 관찰 시점 | 서버 수락 | 수신 확인 | 수신 미확인 | 공지 읽음 |
| --- | ---: | ---: | ---: | ---: |
| 서버가 응답한 직후 | 3건 | 0건 | 3건 | 7명 |
| 한 기기의 같은 수신 기록이 두 번 들어온 뒤 | 3건 | 1건 | 2건 | 7명 |
| 나머지 두 기기의 기록도 들어온 뒤 | 3건 | 3건 | 0건 | 7명 |

첫 줄에서 **몇 명에게 도착했는지는 아직 모릅니다.** 마지막 줄에서도 공지를 읽은 사람은 여전히 7명입니다. 알림을 받았다는 기록만으로 읽음 처리하면, 다음 재알림을 받아야 할 세 명이 명단에서 빠집니다.

### 실행 방법

```sh
node examples/01-reminders/demo.ts
node --test examples/01-reminders/reminders.test.ts
```

[데모](examples/01-reminders/demo.ts)는 위 표의 세 단계를 출력합니다. 테스트에는 대상 선정 후 한 명이 공지를 읽은 경우, 탈퇴한 회원이 있는 경우, 서버가 일부 요청을 거절한 경우도 넣었습니다.

실제 푸시 발송이나 기기 통신은 일어나지 않습니다.
