import { prepareRegistration, type Platform, type Settings, type makeRegistration } from './permissions.ts';

interface Options {
  permission?: boolean;
  appEnabled?: boolean;
  channelEnabled?: boolean;
}

// 당시 권한 테스트에서 사용했던 고정 응답을 가상 데이터로 재현한다.
export const fixedAndroid: typeof makeRegistration = (member, _platform, permission) => ({
  member, platform: 'android', permission,
});

export async function simulate(
  platform: Platform,
  options: Options = {},
  build?: typeof makeRegistration,
) {
  const calls: string[] = [];
  const settings: Settings = {
    platform,
    async checkPermission() {
      calls.push('공통 권한');
      return options.permission ?? true;
    },
    async createChannel() {
      calls.push('채널 생성');
    },
    async isAppEnabled() {
      calls.push('앱 전체');
      return options.appEnabled ?? true;
    },
    async isNoticeChannelEnabled() {
      calls.push('공지 채널');
      return options.channelEnabled ?? true;
    },
  };
  const registration = await prepareRegistration('reader-8', settings, build);
  return { calls, registration };
}
