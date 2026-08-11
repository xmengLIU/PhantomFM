// ===== Shared domain types =====

export interface Track {
  title: string;
  artist: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  duration: number; // in seconds
  audioUrl: string;
}

// ===== Station (existing data.ts format) =====

export interface Station {
  frequency: number;
  name: string;
  mood: string;
  description: string;
  accentClass: string; // e.g. "amber", "cyan", "fuchsia", "emerald"
  textColor: string;
  gradientFrom: string;
  gradientTo: string;
  songs: Song[];
}

// ===== Station adapter for new UI components =====
// Maps existing Station to the shape expected by StationDial/CassetteTape

export interface StationUIData {
  frequency: number;
  name: string;
  genre: string;
  description: string;
  currentTrack: string;
  currentArtist: string;
  djIntro: string;
  tracks: Track[];
}

// ===== Chat =====

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
  isVoicemail?: boolean;
  avatarSeed: string; // for cute pixel avatars
}

export interface VirtualUser {
  id: string;
  name: string;
  avatarSeed: string;
  personality: string;
  stationIdx: number;  // 0-3, or -1 for roaming (appears on all stations)
  speakingStyle: string;
}

// ===== Auth / Login =====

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
