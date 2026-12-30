export type Platform = 'android' | 'ios';
export type Permission = 'allowed' | 'blocked';
export interface Settings {
  platform: Platform;
  checkPermission(): Promise<boolean>;
  createChannel(): Promise<void>;
  isAppEnabled(): Promise<boolean>;
  isNoticeChannelEnabled(): Promise<boolean>;
}

export interface Registration {
  member: string;
  platform: Platform;
  permission: Permission;
}

export function makeRegistration(member: string, platform: Platform, permission: Permission): Registration {
  return { member, platform, permission };
}

// 독서모임 공지에 필요한 두 상태만 다룬다. 결과는 실제 알림 수신을 뜻하지 않는다.
async function checkNotices(settings: Settings): Promise<Permission> {
  const android = settings.platform === 'android';
  if (android) await settings.createChannel();
  if (!(await settings.checkPermission())) return 'blocked';
  if (android) {
    if (!(await settings.isAppEnabled())) return 'blocked';
    if (!(await settings.isNoticeChannelEnabled())) return 'blocked';
  }
  return 'allowed';
}

// 등록 요청을 구성하는 단계까지만 진행한다. 서버에는 전송하지 않는다.
export async function prepareRegistration(
  member: string,
  settings: Settings,
  build: typeof makeRegistration = makeRegistration,
) {
  const permission = await checkNotices(settings);
  return build(member, settings.platform, permission);
}
