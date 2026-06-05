export interface Song {
  id: string;
  title: string;
  artist: string;
  duration: number; // in seconds
  audioUrl: string;
}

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
