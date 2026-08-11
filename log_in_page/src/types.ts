export interface Station {
  frequency: number;
  name: string;
  genre: string;
  description: string;
  currentTrack: string;
  currentArtist: string;
  djIntro: string;
}

export type LoginPlatform = 'netease' | 'qq' | null;

export interface LoginState {
  netease: {
    loggedIn: boolean;
    nickname: string;
    avatar: string;
    isVip: boolean;
  };
  qq: {
    loggedIn: boolean;
    nickname: string;
    avatar: string;
    isVip: boolean;
  };
}
