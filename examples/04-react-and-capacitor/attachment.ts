export interface Attachment {
  name: string;
  bytes: number;
}

export interface Device {
  receive(file: Attachment): Promise<string>;
  discard(path: string): Promise<void>;
  open(path: string): Promise<void>;
}

export type Result = 'signed-out' | 'busy' | 'denied' | 'stale' | 'requested';

// 매 로그인마다 새 객체를 만든다. 회원 번호가 같아도 이전 로그인과 구분한다.
type Session = { reader: string };

export function createReader(request: (reader: string) => Attachment | null, device: Device) {
  let session: Session | null = null;
  let busy = false;

  async function openAttachment(): Promise<Result> {
    const started = session;
    if (!started) return 'signed-out';
    if (busy) return 'busy';

    // 화면을 열었을 때의 권한을 믿지 않고 파일을 요청할 때 다시 확인한다.
    const file = request(started.reader);
    if (!file) return 'denied';

    busy = true;
    try {
      const path = await device.receive(file);
      if (session !== started) {
        await device.discard(path);
        return 'stale';
      }
      await device.open(path);
      return 'requested';
    } finally {
      busy = false;
    }
  }

  return {
    login(reader: string) { session = { reader }; },
    logout() { session = null; },
    get busy() { return busy; },
    openAttachment,
  };
}
