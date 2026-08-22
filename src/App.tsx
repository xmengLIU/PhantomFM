/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Phantom FM — AI Radio Station
 * Retro analog receiver UI with real API-backed audio, DJ, chat & weather.
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Mic,
  Send,
  Radio,
  Sparkles,
  MessageSquare,
  Zap,
  Coffee,
  Flame,
  X,
  ChevronRight,
  Headphones,
  Disc3,
  RefreshCw,
  ArrowLeft,
  Sun,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { STATIONS, VIRTUAL_USERS } from "./data";
import { Station, Song, ChatMessage, LoginState, LoginPlatform, StationUIData, Track } from "./types";
import LoginScreen from "./components/LoginScreen";
import LoginModal from "./components/LoginModal";
import StationDial from "./components/StationDial";
import CassetteTape from "./components/CassetteTape";
import Visualizer from "./components/Visualizer";
import ChatroomTyping from "./components/ChatroomTyping";

// ─── Helpers ───────────────────────────────────────────────────────────

/** Convert existing Station → shape expected by StationDial / CassetteTape */
function stationToUIData(
  station: Station,
  currentSong: Song | undefined,
  djIntroOverride?: string,
): StationUIData {
  return {
    frequency: station.frequency,
    name: station.name,
    genre: station.mood,
    description: station.description,
    currentTrack: currentSong?.title || station.songs[0]?.title || "—",
    currentArtist: currentSong?.artist || station.songs[0]?.artist || "—",
    djIntro: djIntroOverride || `DJ Claudio: "You are tuned to Phantom FM ${station.frequency}, '${station.name}'..."`,
    tracks: station.songs.map((s) => ({ title: s.title, artist: s.artist })),
  };
}

// ─── Component ──────────────────────────────────────────────────────────

export default function App() {
  // ── View / Login State ──────────────────────────────────────────────
  const [view, setView] = useState<"login" | "tuner">("login");
  const [activePlatform, setActivePlatform] = useState<LoginPlatform>(null);
  const [loginState, setLoginState] = useState<LoginState>({
    netease: { loggedIn: false, nickname: "", avatar: "", isVip: false },
    qq: { loggedIn: false, nickname: "", avatar: "", isVip: false },
  });
  const [loginChecked, setLoginChecked] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  // Check cookie status on mount
  useEffect(() => {
    fetch("/check-cookie")
      .then((r) => r.json())
      .then((data) => {
        setDemoMode(!!data.demoMode);
        setLoginState((prev) => ({
          netease: { ...prev.netease, loggedIn: !!data.hasNetease, nickname: data.hasNetease ? "网易云用户" : "" },
          qq: { ...prev.qq, loggedIn: !!data.hasQQ, nickname: data.hasQQ ? "QQ音乐用户" : "" },
        }));
        setLoginChecked(true);
        if (data.demoMode) setView("tuner");
      })
      .catch(() => setLoginChecked(true));
  }, []);

  // Auto-transition to tuner when login is confirmed (e.g. after QR scan redirect)
  useEffect(() => {
    if (loginChecked) {
      if (loginState.netease.loggedIn || loginState.qq.loggedIn) {
        setView("tuner");
      }
    }
  }, [loginChecked, loginState.netease.loggedIn, loginState.qq.loggedIn]);

  // ── Audio / Video States ────────────────────────────────────────────
  const [activeStationIdx, setActiveStationIdx] = useState<number>(0);
  const [currentSongIdx, setCurrentSongIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isDjEnabled, setIsDjEnabled] = useState<boolean>(true);
  const [playbackProgress, setPlaybackProgress] = useState<number>(0);
  const [playbackDuration, setPlaybackDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.5);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isMono, setIsMono] = useState<boolean>(false);
  const [bassBoost, setBassBoost] = useState<boolean>(false);
  const [djVolume, setDjVolume] = useState<number>(0.8);

  // ── Weather + Clock ─────────────────────────────────────────────────
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");
  const [weather, setWeather] = useState<{
    temp: number; condition: string; icon: string; city: string; timezone: string;
  } | null>(null);
  const [locationMode, setLocationMode] = useState<"auto" | "manual">("auto");
  const [citySearch, setCitySearch] = useState<string>("");
  const [isEditingCity, setIsEditingCity] = useState(false);

  // ── DJ / Claudio States ────────────────────────────────────────────
  const [isDJOnAir, setIsDJOnAir] = useState<boolean>(false);
  const [djScript, setDjScript] = useState<string>("");
  const [djSubtitle, setDjSubtitle] = useState<string>("");
  const [djMoodText, setDjMoodText] = useState<string>("");
  const [trackIntro, setTrackIntro] = useState<string>("");
  const [isGeneratingScript, setIsGeneratingScript] = useState<boolean>(false);
  const [subtitleTypedIndex, setSubtitleTypedIndex] = useState<number>(0);
  const [djIntroText, setDjIntroText] = useState<string>("");

  // ── Chat & Voicemail ────────────────────────────────────────────────
  const [chatFeed, setChatFeed] = useState<ChatMessage[]>([]);
  const [userNickname, setUserNickname] = useState<string>("");
  const [userMsgInput, setUserMsgInput] = useState<string>("");
  const [voicemailBox, setVoicemailBox] = useState<string>("");
  const [isGeneratingChat, setIsGeneratingChat] = useState<boolean>(false);
  const [chatInitialized, setChatInitialized] = useState<boolean>(false);
  const [queuedVoicemails, setQueuedVoicemails] = useState<string[]>([]);
  const [activeVoicemail, setActiveVoicemail] = useState<string | null>(null);

  // ── UI ───────────────────────────────────────────────────────────────
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);
  const [isTuning, setIsTuning] = useState<boolean>(false);
  const [tuningFrequency, setTuningFrequency] = useState<number>(88.1);
  const [activeTab, setActiveTab] = useState<"chat" | "call">("chat");

  // ── DJ Voice ────────────────────────────────────────────────────────
  const [djVoice, setDjVoice] = useState<string>("en_female_dacey_uranus_bigtts");
  const DJ_VOICES = [
    { id: "en_female_dacey_uranus_bigtts", label: "Dacey", desc: "Female · Warm" },
    { id: "en_male_tim_uranus_bigtts", label: "Tim", desc: "Male · Deep" },
  ];

  // ── Voicemail Playlist ──────────────────────────────────────────────
  const [isGeneratingPlaylist, setIsGeneratingPlaylist] = useState<boolean>(false);
  const [voicemailPlaylist, setVoicemailPlaylist] = useState<Song[]>([]);
  const [voicemailDjReply, setVoicemailDjReply] = useState<string>("");
  const [voicemailPlaylistName, setVoicemailPlaylistName] = useState<string>("");
  const [showVoicemailResult, setShowVoicemailResult] = useState<boolean>(false);
  const [showQuickPrompts, setShowQuickPrompts] = useState<boolean>(false);
  const [quickPrompts, setQuickPrompts] = useState<string[]>([]);
  const [isLoadingQuickPrompts, setIsLoadingQuickPrompts] = useState<boolean>(false);

  // ── Track resolution ────────────────────────────────────────────────
  const [resolvedTracks, setResolvedTracks] = useState<Record<number, Song[]>>({});
  const [isSmartPlaylistMode, setIsSmartPlaylistMode] = useState<boolean>(false);
  const [smartPlaylistQuery, setSmartPlaylistQuery] = useState<string>("");

  // ── Refs ────────────────────────────────────────────────────────────
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const monoNodeRef = useRef<GainNode | null>(null);
  const bassNodeRef = useRef<BiquadFilterNode | null>(null);
  const activeStationIdxRef = useRef(activeStationIdx);
  const currentSongIdxRef = useRef(currentSongIdx);
  const isPlayingRef = useRef(isPlaying);
  const isDJOnAirRef = useRef(isDJOnAir);
  const isDjEnabledRef = useRef(isDjEnabled);
  const resolvedTracksRef = useRef(resolvedTracks);
  const isSmartPlaylistModeRef = useRef(isSmartPlaylistMode);
  const smartPlaylistQueryRef = useRef(smartPlaylistQuery);
  const tuningTimeoutRef = useRef<number | null>(null);
  const djTransitionIdRef = useRef(0);
  const pendingSpeechRef = useRef<{ text: string; onEndCallback: () => void } | null>(null);
  const clickAudioCache = useRef<HTMLAudioElement | null>(null);

  // Keep refs in sync
  activeStationIdxRef.current = activeStationIdx;
  currentSongIdxRef.current = currentSongIdx;
  isPlayingRef.current = isPlaying;
  isDJOnAirRef.current = isDJOnAir;
  isDjEnabledRef.current = isDjEnabled;
  resolvedTracksRef.current = resolvedTracks;
  isSmartPlaylistModeRef.current = isSmartPlaylistMode;
  smartPlaylistQueryRef.current = smartPlaylistQuery;

  const activeStation = STATIONS[activeStationIdx];
  const stationSongs = resolvedTracks[activeStationIdx] || activeStation.songs;
  const activeSong = stationSongs[currentSongIdx] || activeStation.songs[0];
  const upcomingSong = stationSongs[(currentSongIdx + 1) % stationSongs.length] || stationSongs[0];
  const formatPlaybackTime = (seconds: number) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
    const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
    const remainder = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remainder}`;
  };

  // ═══════════════════════════════════════════════════════════════════════
  // EFFECTS — Business Logic (preserved from original App.tsx)
  // ═══════════════════════════════════════════════════════════════════════

  // Load real tracks from backend on mount
  useEffect(() => {
    async function loadRealTracks() {
      for (let i = 0; i < STATIONS.length; i++) {
        const station = STATIONS[i];
        const queries = station.songs.map((s) => `${s.title} - ${s.artist}`);
        try {
          const res = await fetch("/api/music/resolve", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ queries }),
          });
          if (!res.ok) continue;
          const data = await res.json();
          if (data.tracks?.length) {
            const mapped: Song[] = data.tracks.map((t: any) => ({
              id: t.query,
              title: t.title,
              artist: t.artist,
              duration: station.songs.find((s) => `${s.title} - ${s.artist}` === t.query)?.duration || 300,
              audioUrl: t.streamUrl,
            }));
            setResolvedTracks((prev) => ({ ...prev, [i]: mapped }));
            console.log(`[tracks] Station ${station.name}: loaded ${mapped.length} real tracks`);
          }
        } catch (err) {
          console.warn(`[tracks] Failed to load tracks for ${station.name}:`, err);
        }
      }
    }
    loadRealTracks();
  }, []);

  // Keep audio src synced with activeSong
  useEffect(() => {
    if (audioRef.current && activeSong?.audioUrl) {
      const currentSrc = audioRef.current.currentSrc || "";
      if (!currentSrc.includes(activeSong.audioUrl)) {
        console.log("[audio] updating src:", activeSong.title, "→", activeSong.audioUrl.slice(0, 60) + "...");
        setPlaybackProgress(0);
        setPlaybackDuration(0);
        audioRef.current.src = activeSong.audioUrl;
        audioRef.current.load();
      }
    }
  }, [activeSong]);

  // Init Audio element + song-ended handler
  useEffect(() => {
    audioRef.current = new Audio();
    console.log("[audio] Audio element created");

    let isExtending = false;
    const updatePlaybackProgress = () => {
      if (!audioRef.current) return;
      setPlaybackProgress(audioRef.current.currentTime || 0);
    };
    const updatePlaybackDuration = () => {
      if (!audioRef.current) return;
      setPlaybackDuration(Number.isFinite(audioRef.current.duration) ? audioRef.current.duration : 0);
    };

    const handleSongEnded = () => {
      console.log("[audio] Song ended, auto-advancing");
      const idx = activeStationIdxRef.current;
      const songs = resolvedTracksRef.current[idx] || STATIONS[idx].songs;
      const nextIdx = (currentSongIdxRef.current + 1) % songs.length;

      // Smart playlist extension
      if (isSmartPlaylistModeRef.current && smartPlaylistQueryRef.current && !isExtending) {
        isExtending = true;
        const recentTitles = songs.slice(-5).map((s: Song) => s.title);
        const station = STATIONS[idx];
        fetch("/api/playlist/extend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            request: smartPlaylistQueryRef.current,
            stationName: station.name,
            stationMood: station.mood,
            frequency: station.frequency,
            recentTitles,
          }),
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (data?.track?.available && data?.track?.audioUrl) {
              const newTrack: Song = {
                id: `ext-${Date.now()}`,
                title: data.track.title,
                artist: data.track.artist,
                duration: data.track.duration || 240,
                audioUrl: data.track.audioUrl,
              };
              setResolvedTracks((prev) => {
                const prevSongs = prev[idx] || STATIONS[idx].songs;
                return { ...prev, [idx]: [...prevSongs, newTrack] };
              });
              setVoicemailPlaylist((prev) => [...prev, { ...newTrack, available: true } as any]);
              console.log(`[playlist/extend] added: "${newTrack.title}" by ${newTrack.artist}`);
            }
            isExtending = false;
          })
          .catch((err) => {
            console.warn("[playlist/extend] fetch failed:", err);
            isExtending = false;
          });
      }

      if (isPlayingRef.current) {
        if (isDjEnabledRef.current) {
          triggerDJOnAirTransition(nextIdx, "track", null, idx);
        } else {
          switchToTrack(nextIdx, songs);
        }
      } else {
        switchToTrack(nextIdx, songs);
      }
    };

    audioRef.current.addEventListener("ended", handleSongEnded);
    audioRef.current.addEventListener("timeupdate", updatePlaybackProgress);
    audioRef.current.addEventListener("loadedmetadata", updatePlaybackDuration);
    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener("ended", handleSongEnded);
        audioRef.current.removeEventListener("timeupdate", updatePlaybackProgress);
        audioRef.current.removeEventListener("loadedmetadata", updatePlaybackDuration);
        audioRef.current.pause();
      }
      if (ttsAudioRef.current) {
        ttsAudioRef.current.pause();
        ttsAudioRef.current.src = "";
      }
      window.speechSynthesis.cancel();
    };
  }, []);

  // Web Audio API processing chain
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || sourceNodeRef.current) return;
    const audioCtx = new AudioContext();
    audioCtxRef.current = audioCtx;
    const source = audioCtx.createMediaElementSource(audio);
    sourceNodeRef.current = source;

    const monoGain = audioCtx.createGain();
    monoGain.channelCount = 2;
    monoGain.channelCountMode = "max";
    monoGain.channelInterpretation = "speakers";
    monoGain.gain.value = 1;
    monoNodeRef.current = monoGain;

    const bassFilter = audioCtx.createBiquadFilter();
    bassFilter.type = "lowshelf";
    bassFilter.frequency.value = 150;
    bassFilter.gain.value = 0;
    bassNodeRef.current = bassFilter;

    source.connect(monoGain);
    monoGain.connect(bassFilter);
    bassFilter.connect(audioCtx.destination);
    console.log("[audio] Web Audio API processing chain initialized");
  }, []);

  // Mono toggle
  useEffect(() => {
    const node = monoNodeRef.current;
    if (!node) return;
    if (isMono) { node.channelCount = 1; node.channelCountMode = "explicit"; }
    else { node.channelCount = 2; node.channelCountMode = "max"; }
  }, [isMono]);

  // Bass boost toggle
  useEffect(() => {
    const node = bassNodeRef.current;
    if (!node) return;
    const now = node.context.currentTime;
    node.gain.cancelScheduledValues(now);
    node.gain.setTargetAtTime(bassBoost ? 8 : 0, now, 0.05);
  }, [bassBoost]);

  // Clear quick prompts cache when station or weather changes
  useEffect(() => { setQuickPrompts([]); }, [activeStationIdx, weather?.condition, weather?.temp]);

  // Volume / mute sync
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume * (isDJOnAir ? 0.15 : 1);
    }
  }, [volume, isMuted, isDJOnAir]);

  // Station / song change → update audio src
  useEffect(() => {
    if (audioRef.current) {
      const currentSrc = audioRef.current.src || "";
      const targetUrl = activeSong.audioUrl;
      if (targetUrl && !currentSrc.includes(targetUrl)) {
        audioRef.current.src = targetUrl;
        audioRef.current.load();
      }
      if (isPlaying && !isDJOnAir && !isGeneratingScript) {
        audioRef.current.play().catch((err) => console.log("Audio play deferred:", err));
      }
    }
  }, [activeStationIdx, currentSongIdx, isGeneratingScript]);

  // Typewriter effect for DJ subtitles
  useEffect(() => {
    if (!isDJOnAir || !djScript) { setDjSubtitle(""); setSubtitleTypedIndex(0); return; }
    if (subtitleTypedIndex < djScript.length) {
      const timer = setTimeout(() => {
        setDjSubtitle((prev) => prev + djScript[subtitleTypedIndex]);
        setSubtitleTypedIndex((prev) => prev + 1);
      }, 35);
      return () => clearTimeout(timer);
    }
  }, [isDJOnAir, djScript, subtitleTypedIndex]);

  // ═══════════════════════════════════════════════════════════════════════
  // WEATHER + CLOCK
  // ═══════════════════════════════════════════════════════════════════════

  const weatherCodeToText = (code: number): string => {
    if (code <= 1) return "Clear"; if (code <= 3) return "Cloudy";
    if (code <= 48) return "Fog"; if (code <= 57) return "Drizzle";
    if (code <= 67) return "Rain"; if (code <= 77) return "Snow";
    if (code <= 82) return "Showers"; if (code <= 86) return "Snow";
    return "Storm";
  };
  const weatherCodeToIcon = (code: number): string => {
    if (code <= 1) return "☀️"; if (code <= 3) return "⛅";
    if (code <= 48) return "🌫️"; if (code <= 57) return "🌧️";
    if (code <= 67) return "🌧️"; if (code <= 77) return "❄️";
    if (code <= 82) return "🌦️"; if (code <= 86) return "🌨️";
    return "⛈️";
  };

  const fetchWeatherByCoords = async (lat: number, lon: number, cityOverride?: string) => {
    try {
      let city = cityOverride || "";
      if (!city) {
        try {
          const nomRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=10&accept-language=en`,
            { headers: { "User-Agent": "PhantomFM-Radio/1.0" } }
          );
          const nomData = await nomRes.json();
          const addr = nomData?.address || {};
          city = addr.city || addr.town || addr.village || addr.county || addr.state || addr.country || "";
        } catch { /* fall through */ }
        if (!city) city = `${lat.toFixed(1)}°, ${lon.toFixed(1)}°`;
      }
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`
      );
      const weatherData = await weatherRes.json();
      const current = weatherData?.current_weather;
      const tz = weatherData?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (current) {
        setWeather({
          temp: Math.round(current.temperature),
          condition: weatherCodeToText(current.weathercode),
          icon: weatherCodeToIcon(current.weathercode),
          city,
          timezone: tz,
        });
      }
    } catch (err) { console.warn("[weather] fetch failed:", err); }
  };

  const searchCityWeather = async (query: string) => {
    if (!query.trim()) return;
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=3&language=en&format=json`
      );
      const geoData = await geoRes.json();
      const result = geoData?.results?.[0];
      if (result?.latitude && result?.longitude) {
        const displayName = result.admin1 ? `${result.name}, ${result.admin1}` : result.name;
        setLocationMode("manual");
        await fetchWeatherByCoords(result.latitude, result.longitude, displayName);
      } else { console.warn("[weather] city not found:", query); }
    } catch (err) { console.warn("[weather] city search failed:", err); }
  };

  const handleCitySearch = (e: React.FormEvent) => {
    e.preventDefault(); searchCityWeather(citySearch); setCitySearch(""); setIsEditingCity(false);
  };
  const resetToAutoLocation = () => {
    setLocationMode("auto"); setIsEditingCity(false); setCitySearch("");
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
        () => fallbackIpLocation(), { timeout: 5000 }
      );
    } else fallbackIpLocation();
  };
  const fallbackIpLocation = () => {
    fetch("https://ipapi.co/json/")
      .then((r) => r.ok ? r.json() : null)
      .then((data) => { if (data?.latitude) fetchWeatherByCoords(data.latitude, data.longitude); })
      .catch(() => {});
  };

  const locationTimezone = weather?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const opts: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: locationTimezone, hour12: false };
      const dateOpts: Intl.DateTimeFormatOptions = { weekday: "short", day: "2-digit", month: "short", year: "numeric", timeZone: locationTimezone };
      setCurrentTime(new Intl.DateTimeFormat("en-GB", opts).format(now));
      setCurrentDate(new Intl.DateTimeFormat("en-GB", dateOpts).format(now));
    };
    tick();
    const clockTimer = setInterval(tick, 1000);
    if (!weather) {
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
          () => fallbackIpLocation(), { timeout: 5000 }
        );
      } else fallbackIpLocation();
    }
    return () => clearInterval(clockTimer);
  }, [locationTimezone]);

  // ═══════════════════════════════════════════════════════════════════════
  // AUDIO HELPERS
  // ═══════════════════════════════════════════════════════════════════════

  const playStaticNoise = (_durationSec = 1.0, volumeLevel = 0.12) => {
    try {
      if (!clickAudioCache.current) clickAudioCache.current = new Audio("/click.mp3");
      const audio = clickAudioCache.current;
      audio.volume = volumeLevel; audio.currentTime = 0;
      audio.play().catch(() => {});
    } catch (e) { console.warn("Click sound failed:", e); }
  };

  // ═══════════════════════════════════════════════════════════════════════
  // DJ TRANSITION ENGINE (TTS + Script)
  // ═══════════════════════════════════════════════════════════════════════

  const triggerDJOnAirTransition = async (
    targetSongIdx = currentSongIdxRef.current,
    announcementMode: "track" | "station" = "track",
    forceWithVoicemail: string | null = null,
    stationIdx = activeStationIdxRef.current,
  ) => {
    if (isGeneratingScript) { console.log("[DJ] transition blocked"); return; }
    console.log("[DJ] triggerDJOnAirTransition called");
    const transitionId = ++djTransitionIdRef.current;

    // Hold the target track until its opening announcement has finished.
    if (audioRef.current) audioRef.current.pause();
    playStaticNoise(0.08, 0.1);
    setIsDJOnAir(true); setDjScript(""); setDjSubtitle(""); setDjMoodText("Connecting...");
    setIsGeneratingScript(true);

    let selectedVoicemail = forceWithVoicemail;
    if (!selectedVoicemail && queuedVoicemails.length > 0) {
      selectedVoicemail = queuedVoicemails[0];
      setQueuedVoicemails((prev) => prev.slice(1));
    }
    setActiveVoicemail(selectedVoicemail);

    const station = STATIONS[stationIdx];
    const songs = resolvedTracksRef.current[stationIdx] || station.songs;
    const previousSong = songs[currentSongIdxRef.current] || songs[0];
    const nextSong = songs[targetSongIdx] || songs[0];
    setCurrentSongIdx(targetSongIdx);

    try {
      console.log("[DJ] fetching script from backend...");
      const response = await fetch("/api/dj/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frequency: station.frequency,
          stationName: station.name,
          stationMood: station.mood,
          currentSong: previousSong?.title || "Station opening",
          nextSong: nextSong.title,
          announcementMode,
          userMessage: selectedVoicemail,
          weekday: new Date().getDay(),
          weatherCondition: weather?.condition || "",
          temperature: weather?.temp ?? null,
        }),
      });
      const data = await response.json();
      if (transitionId !== djTransitionIdRef.current || !isDjEnabledRef.current) return;
      console.log("[DJ] backend response:", data.script ? "has script" : "no script", data.error || "");
      setIsGeneratingScript(false);

      const scriptText = data.script || data.fallback?.script || "";
      if (scriptText) {
        setDjScript(scriptText);
        setDjMoodText(data.moodText || data.fallback?.moodText || "Good Vibe");
        setTrackIntro(data.trackIntro || data.fallback?.trackIntro || "");

        // Update DJ intro for StationDial display
        setDjIntroText(scriptText.slice(0, 120) + (scriptText.length > 120 ? "…" : ""));

        setChatFeed((prev) => [...prev, {
          id: `claudio-${Date.now()}`,
          sender: `📻 DJ Claudio (${station.accentClass.toUpperCase()})`,
          text: `[ON AIR]: ${scriptText}`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          avatarSeed: "claudio_face",
        }]);

        speakScriptOutLoud(scriptText, () => {
          if (transitionId === djTransitionIdRef.current) transitionBackToMusic(targetSongIdx);
        });
      } else {
        throw new Error("Empty script returned");
      }
    } catch (err) {
      if (transitionId !== djTransitionIdRef.current || !isDjEnabledRef.current) return;
      console.error("[DJ] Backend request failed, executing fallback broadcast:", err);
      setIsGeneratingScript(false);
      const fallbackMsg = "Looks like a little friction on our antenna lines folks, but DJ Claudio is here and keeping the tape turning. Moving on to our next hot tune!";
      setDjScript(fallbackMsg);
      setDjMoodText("Friction Squeezed");
      setDjIntroText(fallbackMsg);
      speakScriptOutLoud(fallbackMsg, () => {
        if (transitionId === djTransitionIdRef.current) transitionBackToMusic(targetSongIdx);
      });
    }
  };

  const startPendingSpeech = () => {
    const pending = pendingSpeechRef.current;
    if (!pending || !isPlayingRef.current) return;
    pendingSpeechRef.current = null;
    const utterance = new SpeechSynthesisUtterance(pending.text);
    utterance.onend = pending.onEndCallback;
    utterance.onerror = () => pending.onEndCallback();
    window.speechSynthesis.speak(utterance);
  };

  const speakScriptOutLoud = async (
    text: string,
    onEndCallback: () => void,
    options: { allowBrowserFallback?: boolean } = {},
  ) => {
    const allowBrowserFallback = options.allowBrowserFallback ?? false;
    if (ttsAudioRef.current) { ttsAudioRef.current.pause(); ttsAudioRef.current.src = ""; }
    pendingSpeechRef.current = null;
    try {
      console.log("[TTS] requesting synthesis...");
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voiceType: djVoice }),
      });
      if (!res.ok) throw new Error(`TTS API error ${res.status}`);
      const data = await res.json();
      if (!data.ttsUrl) throw new Error("No ttsUrl returned");

      console.log("[TTS] playing:", data.ttsUrl);
      const ttsAudio = new Audio(data.ttsUrl);
      ttsAudio.volume = djVolume;
      ttsAudioRef.current = ttsAudio;
      ttsAudio.onended = () => { console.log("[TTS] playback finished"); onEndCallback(); };
      ttsAudio.onerror = (e) => { console.warn("[TTS] playback error:", e); onEndCallback(); };
      if (isPlayingRef.current) await ttsAudio.play();
    } catch (err) {
      // Smart Playlist and normal DJ output must use the Volcengine-generated
      // file. Browser SpeechSynthesis has a different voice and can be
      // triggered when autoplay rejects the freshly fetched audio.
      console.warn("[TTS] Volcengine playback failed:", err);
      if (!allowBrowserFallback) {
        onEndCallback();
        return;
      }
      window.speechSynthesis.cancel();
      pendingSpeechRef.current = { text, onEndCallback };
      startPendingSpeech();
    }
  };

  const transitionBackToMusic = (nextSongIdx: number) => {
    pendingSpeechRef.current = null;
    if (ttsAudioRef.current) { ttsAudioRef.current.pause(); ttsAudioRef.current.src = ""; }
    window.speechSynthesis.cancel();
    setIsDJOnAir(false); setActiveVoicemail(null); setCurrentSongIdx(nextSongIdx);
    playStaticNoise(0.08, 0.1);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.volume = volume;
        if (isPlayingRef.current) audioRef.current.play().catch((_) => {});
      }
    }, 400);
  };

  // ═══════════════════════════════════════════════════════════════════════
  // PLAYBACK CONTROLS
  // ═══════════════════════════════════════════════════════════════════════

  const pauseDjOutput = () => {
    if (ttsAudioRef.current) ttsAudioRef.current.pause();
    if (window.speechSynthesis.speaking) window.speechSynthesis.pause();
  };

  const resumeDjOutput = () => {
    if (ttsAudioRef.current?.src) {
      ttsAudioRef.current.play().catch((err) => console.warn("[TTS] resume blocked:", err.message));
    } else if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    } else {
      startPendingSpeech();
    }
  };

  const switchToTrack = (nextIdx: number, songs: Song[]) => {
    // A manual skip takes priority over the DJ transition currently in progress.
    djTransitionIdRef.current += 1;
    pendingSpeechRef.current = null;
    if (ttsAudioRef.current) { ttsAudioRef.current.pause(); ttsAudioRef.current.src = ""; }
    window.speechSynthesis.cancel();
    setIsDJOnAir(false);
    setIsGeneratingScript(false);
    setActiveVoicemail(null);
    setCurrentSongIdx(nextIdx);

    const nextSong = songs[nextIdx];
    if (audioRef.current && nextSong?.audioUrl) {
      audioRef.current.src = nextSong.audioUrl;
      audioRef.current.load();
      audioRef.current.volume = isMuted ? 0 : volume;
      if (isPlayingRef.current) audioRef.current.play().catch(() => {});
    }
    playStaticNoise(0.08, 0.1);
  };

  const selectTrackWithOptionalDj = (nextIdx: number, songs: Song[]) => {
    if (isPlayingRef.current && isDjEnabledRef.current && !isDJOnAirRef.current) {
      triggerDJOnAirTransition(nextIdx, "track");
    } else {
      switchToTrack(nextIdx, songs);
    }
  };

  const handlePlayPause = () => {
    const nextPlayState = !isPlayingRef.current;
    setIsPlaying(nextPlayState);
    if (audioRef.current) {
      const currentSrc = audioRef.current.src || "";
      const expectedPath = activeSong?.audioUrl || "";
      if (!currentSrc || !currentSrc.includes(expectedPath)) {
        if (activeSong?.audioUrl) { audioRef.current.src = activeSong.audioUrl; audioRef.current.load(); }
      }
      if (nextPlayState) {
        if (isDjEnabledRef.current && !isDJOnAirRef.current && audioRef.current.currentTime <= 0.05) {
          triggerDJOnAirTransition(currentSongIdxRef.current, "track");
          return;
        }
        audioRef.current.volume = isMuted ? 0 : volume * (isDJOnAirRef.current ? 0.15 : 1);
        audioRef.current.play().then(() => console.log("[audio] playback started")).catch((err) => console.warn("[audio] playback blocked:", err.message));
        if (isDJOnAirRef.current) resumeDjOutput();
      } else {
        audioRef.current.pause();
        pauseDjOutput();
        console.log("[audio] playback paused (music + DJ)");
      }
    }
  };

  const handleSkipBack = () => {
    const songs = resolvedTracksRef.current[activeStationIdxRef.current] || STATIONS[activeStationIdxRef.current].songs;
    const prevIdx = (currentSongIdxRef.current - 1 + songs.length) % songs.length;
    selectTrackWithOptionalDj(prevIdx, songs);
  };

  const handleSkipForward = () => {
    const songs = resolvedTracksRef.current[activeStationIdxRef.current] || STATIONS[activeStationIdxRef.current].songs;
    const nextIdx = (currentSongIdxRef.current + 1) % songs.length;
    selectTrackWithOptionalDj(nextIdx, songs);
  };

  const handleMuteBtn = () => { setIsMuted(!isMuted); };

  const handleDjToggle = () => {
    const nextEnabled = !isDjEnabledRef.current;
    setIsDjEnabled(nextEnabled);
    if (nextEnabled || !isDJOnAirRef.current) return;

    // Turning DJ off also stops the current announcement immediately.
    djTransitionIdRef.current += 1;
    pendingSpeechRef.current = null;
    if (ttsAudioRef.current) { ttsAudioRef.current.pause(); ttsAudioRef.current.src = ""; }
    window.speechSynthesis.cancel();
    setIsDJOnAir(false);
    setIsGeneratingScript(false);
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
      if (isPlayingRef.current) audioRef.current.play().catch(() => {});
    }
  };

  // Station tuning
  const tuneToStation = (stationIndex: number) => {
    if (stationIndex === activeStationIdx) return;
    if (tuningTimeoutRef.current) { clearTimeout(tuningTimeoutRef.current); tuningTimeoutRef.current = null; }
    setIsTuning(true);
    setTuningFrequency(STATIONS[stationIndex].frequency);
    playStaticNoise(0.08, 0.1);

    if (ttsAudioRef.current) { ttsAudioRef.current.pause(); ttsAudioRef.current.src = ""; }
    window.speechSynthesis.cancel();
    setIsDJOnAir(false); setIsSmartPlaylistMode(false);

    tuningTimeoutRef.current = window.setTimeout(() => {
      tuningTimeoutRef.current = null;
      setActiveStationIdx(stationIndex); setCurrentSongIdx(0); setIsTuning(false);
      if (isPlayingRef.current) {
        setTimeout(() => {
          if (isDjEnabledRef.current) {
            triggerDJOnAirTransition(0, "station", null, stationIndex);
          }
        }, 0);
      }
    }, 800);
  };

  // ═══════════════════════════════════════════════════════════════════════
  // AI CHATROOM
  // ═══════════════════════════════════════════════════════════════════════

  const generateChatroomMessages = async (trigger: "user_message" | "ambient" | "seed", userMessage?: string) => {
    if (isGeneratingChat) return;
    setIsGeneratingChat(true);
    try {
      const recentChat = chatFeed.slice(-8).map((m) => ({ sender: m.sender, text: m.text, isVoicemail: m.isVoicemail }));
      const response = await fetch("/api/chatroom/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frequency: activeStation.frequency, stationName: activeStation.name, stationMood: activeStation.mood,
          currentSongTitle: activeSong?.title || "", currentSongArtist: activeSong?.artist || "",
          lastDjScript: djScript ? djScript.slice(0, 200) : undefined,
          recentChat, trigger, userMessage: userMessage || undefined,
          userNickname: userNickname.trim() || undefined, stationIdx: activeStationIdx,
          messageCount: trigger === "seed" ? 3 : 2,
        }),
      });
      const data = await response.json();
      const newMessages: ChatMessage[] = (data.messages || []).map(
        (m: { sender: string; text: string; avatarSeed: string }, index: number) => ({
          id: `ai-${Date.now()}-${index}`, sender: m.sender, text: m.text,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), avatarSeed: m.avatarSeed,
        })
      );
      if (newMessages.length > 0) {
        setChatFeed((prev) => [...prev, newMessages[0]]);
        for (let i = 1; i < newMessages.length; i++) {
          await new Promise((resolve) => setTimeout(resolve, 1200 + Math.random() * 1500));
          setChatFeed((prev) => [...prev, newMessages[i]]);
        }
      }
    } catch (err) { console.error("[chatroom] fetch failed:", err); }
    finally { setIsGeneratingChat(false); }
  };

  // Seed + ambient chat
  useEffect(() => {
    const timer = setTimeout(() => { generateChatroomMessages("seed"); setChatInitialized(true); }, 500);
    return () => clearTimeout(timer);
  }, [activeStationIdx]);

  useEffect(() => {
    if (!chatInitialized) return;
    let ambientTimer: number | null = null;
    const scheduleNext = () => {
      const delay = 18000 + Math.random() * 27000;
      ambientTimer = window.setTimeout(() => {
        if (!isDJOnAir && !isGeneratingChat) generateChatroomMessages("ambient");
        scheduleNext();
      }, delay);
    };
    scheduleNext();
    return () => { if (ambientTimer) clearTimeout(ambientTimer); };
  }, [chatInitialized, activeStationIdx, isDJOnAir, isGeneratingChat]);

  // ═══════════════════════════════════════════════════════════════════════
  // CHAT & VOICEMAIL INTERACTIONS
  // ═══════════════════════════════════════════════════════════════════════

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userMsgInput.trim()) return;
    const nickname = userNickname.trim() || "Guest Listener";
    const newMsg: ChatMessage = {
      id: `chat-${Date.now()}`, sender: nickname, text: userMsgInput.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      avatarSeed: nickname.toLowerCase(),
    };
    setChatFeed((prev) => [...prev, newMsg]);
    const sentMessage = userMsgInput.trim();
    setUserMsgInput("");
    generateChatroomMessages("user_message", sentMessage);
  };

  const handleSubmitVoicemail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!voicemailBox.trim()) return;
    const callerName = userNickname.trim() || "Caller Live";
    const messageText = voicemailBox.trim();
    playStaticNoise(0.08, 0.1);
    setChatFeed((prev) => [...prev, {
      id: `vm-notif-${Date.now()}`,
      sender: "SYSTEM STUDIO NOTICE",
      text: `📞 LIVE CALL IN: Listener "${callerName}" submitted a voicemail! [Message reads: "${messageText}"]. Broadcasting to DJ booth.`,
      isVoicemail: true,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      avatarSeed: "phone",
    }]);
    setVoicemailBox("");
    const fullVoicemail = `Sent by live listener "${callerName}": "${messageText}"`;
    triggerDJOnAirTransition(currentSongIdxRef.current, "track", fullVoicemail);
  };

  const fetchQuickPrompts = async () => {
    if (quickPrompts.length > 0) return;
    setIsLoadingQuickPrompts(true);
    try {
      const res = await fetch("/api/quick-prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekday: new Date().getDay(), weatherCondition: weather?.condition || "",
          temperature: weather?.temp ?? null, stationName: activeStation.name, stationMood: activeStation.mood,
        }),
      });
      if (res.ok) { const data = await res.json(); if (data.prompts?.length) setQuickPrompts(data.prompts); }
    } catch (err) { console.warn("[quick-prompts] fetch failed:", err); }
    finally { setIsLoadingQuickPrompts(false); }
  };

  const handlePlayPlaylistTrack = (clickedIdx: number) => {
    const track = voicemailPlaylist[clickedIdx] as any;
    if (!track?.available || !track?.audioUrl) return;
    playStaticNoise(0.08, 0.1);
    const playableSongs: Song[] = voicemailPlaylist
      .filter((p: any) => p.available && p.audioUrl)
      .map((p: any, idx: number) => ({ id: `vm-${Date.now()}-${idx}`, title: p.title, artist: p.artist, duration: p.duration || 240, audioUrl: p.audioUrl }));
    const playableIndex = playableSongs.findIndex((s) => s.audioUrl === track.audioUrl);
    djTransitionIdRef.current += 1;
    pendingSpeechRef.current = null;
    if (ttsAudioRef.current) { ttsAudioRef.current.pause(); ttsAudioRef.current.src = ""; }
    window.speechSynthesis.cancel();
    setIsDJOnAir(isDjEnabledRef.current);
    setResolvedTracks((prev) => ({ ...prev, [activeStationIdx]: playableSongs }));
    setCurrentSongIdx(playableIndex >= 0 ? playableIndex : 0);
    setIsPlaying(true); setIsSmartPlaylistMode(true);
    window.setTimeout(() => {
      if (isDjEnabledRef.current) {
        triggerDJOnAirTransition(playableIndex >= 0 ? playableIndex : 0, "track");
      } else if (audioRef.current) {
        audioRef.current.src = track.audioUrl; audioRef.current.load();
        audioRef.current.volume = isMuted ? 0 : volume;
        audioRef.current.play().catch(() => {});
      }
    }, 0);
  };

  const handleGeneratePlaylist = async () => {
    const msg = voicemailBox.trim();
    if (!msg) return;
    setIsGeneratingPlaylist(true); playStaticNoise(0.08, 0.1);
    try {
      const res = await fetch("/api/voicemail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userMessage: msg, frequency: activeStation.frequency, stationName: activeStation.name,
          stationMood: activeStation.mood, djPersona: activeStation.name, currentSong: activeSong?.title || "",
          weekday: new Date().getDay(), weatherCondition: weather?.condition || "", temperature: weather?.temp ?? null,
        }),
      });
      if (!res.ok) throw new Error("Voicemail API failed");
      const data = await res.json();
      if (!data.playlist?.length) { alert("DJ couldn't find matching songs. Try a different request!"); setIsGeneratingPlaylist(false); return; }

      const playableSongs: Song[] = data.playlist
        .filter((p: any) => p.available && p.audioUrl)
        .map((p: any, idx: number) => ({ id: `vm-${Date.now()}-${idx}`, title: p.title, artist: p.artist, duration: p.duration || 240, audioUrl: p.audioUrl }));

      setVoicemailPlaylist(data.playlist); setVoicemailDjReply(data.djReply || "");
      setVoicemailPlaylistName(data.playlistName || "DJ Claudio's Picks"); setShowVoicemailResult(true);

      if (!playableSongs.length) { alert("DJ couldn't find playable songs. Try a different mood!"); setIsGeneratingPlaylist(false); return; }

      setIsDJOnAir(isDjEnabledRef.current);
      setResolvedTracks((prev) => ({ ...prev, [activeStationIdx]: playableSongs }));
      setCurrentSongIdx(0); setIsPlaying(true); setIsSmartPlaylistMode(true); setSmartPlaylistQuery(msg);

      const callerName = userNickname.trim() || "Anonymous";
      setChatFeed((prev) => [...prev, {
        id: `vm-playlist-${Date.now()}`, sender: "SYSTEM STUDIO NOTICE",
        text: `🎵 PLAYLIST GENERATED for "${callerName}": "${data.playlistName}" (${playableSongs.length}/${data.playlist.length} playable). DJ Claudio is introducing your mix now!`,
        isVoicemail: true, timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), avatarSeed: "music",
      }]);
      setVoicemailBox("");

      const introText = data.djReply || "Hey there! Here's a special playlist just for you.";
      setDjScript(introText); setDjMoodText(data.playlistName || "Custom Mix");
      setDjIntroText(introText);
      setTrackIntro(`Now playing: ${data.introTrack || playableSongs[0]?.title || ""}`);

      setTimeout(() => {
        if (isDjEnabledRef.current) {
          if (audioRef.current) audioRef.current.pause();
          setIsDJOnAir(true);
          speakScriptOutLoud(introText, () => {
            setIsDJOnAir(false); setDjSubtitle(""); setSubtitleTypedIndex(0);
            if (audioRef.current) {
              audioRef.current.volume = isMuted ? 0 : volume;
              audioRef.current.play().catch(() => {});
            }
          }, { allowBrowserFallback: false });
        } else if (audioRef.current && playableSongs[0]?.audioUrl) {
          audioRef.current.src = playableSongs[0].audioUrl; audioRef.current.load();
          audioRef.current.volume = isMuted ? 0 : volume;
          audioRef.current.play().catch((err) => console.warn("[audio] autoplay blocked:", err.message));
        }
      }, 0);
    } catch (err) { console.error("[voicemail] playlist generation failed:", err); alert("Failed to generate playlist. Please try again."); }
    finally { setIsGeneratingPlaylist(false); }
  };

  // ═══════════════════════════════════════════════════════════════════════
  // LOGIN HANDLERS
  // ═══════════════════════════════════════════════════════════════════════

  const handleTriggerLogin = (platform: LoginPlatform) => { setActivePlatform(platform); };
  const handleLoginSuccess = (platform: "netease" | "qq", nickname: string) => {
    setLoginState((prev) => ({ ...prev, [platform]: { loggedIn: true, nickname, avatar: "", isVip: true } }));
    setActivePlatform(null);
  };
  const handleLogout = (platform: "netease" | "qq") => {
    setLoginState((prev) => ({ ...prev, [platform]: { loggedIn: false, nickname: "", avatar: "", isVip: false } }));
  };
  const handleDirectEnter = () => { setView("tuner"); };

  // Wire LoginScreen to real endpoints
  const handleRealLogin = (platform: LoginPlatform) => {
    if (platform === "netease") window.location.href = "/login";
    else if (platform === "qq") window.location.href = "/qq-login";
  };

  // ═══════════════════════════════════════════════════════════════════════
  // ADAPTER: Station → StationUIData for new components
  // ═══════════════════════════════════════════════════════════════════════

  const stationUIData: StationUIData = stationToUIData(activeStation, activeSong, djIntroText || undefined);

  // ═══════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════

  // ── Login View ──────────────────────────────────────────────────────
  if (view === "login") {
    return (
      <>
        <LoginScreen
          loginState={loginState}
          onTriggerLogin={handleRealLogin}
          onDirectEnter={handleDirectEnter}
          onLogout={handleLogout}
        />
        <LoginModal
          platform={activePlatform}
          onClose={() => setActivePlatform(null)}
          onLoginSuccess={handleLoginSuccess}
        />
      </>
    );
  }

  // ── Main Tuner View ─────────────────────────────────────────────────
  return (
    <div id="application-root" className="min-h-screen bg-[#0A0A0A] text-[#F5F5F0] select-none overflow-x-hidden relative font-sans">
      {demoMode && (
        <div className="relative z-30 w-full bg-[#1a0f08] border-b border-[#FF4D00]/25 px-4 py-2 text-center text-[10px] font-mono tracking-wide text-[#FFB08A]">
          DEMO SIGNAL · AI responses are simulated for portfolio review · Music playback depends on available public sources
        </div>
      )}
      {/* Background patterns */}
      <div className="fixed inset-0 pointer-events-none opacity-35 editorial-glow-radial" />
      <div className="fixed inset-0 pointer-events-none opacity-30 editorial-grid" />

      {/* ═════ HEADER ═════ */}
      <header className="w-full max-w-7xl mx-auto border-b border-[rgba(255,255,255,0.06)] pb-3 flex flex-col md:flex-row items-center justify-between gap-3 z-10 relative px-4 md:px-6 pt-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setView("login")}
            className="p-3 bg-[#111111] border border-[rgba(255,255,255,0.06)] rounded-lg hover:bg-[#181818] text-stone-400 hover:text-[#FF4D00] transition-all cursor-pointer active:scale-95 shadow-md flex items-center justify-center hover:border-[#FF4D00]/20"
            title="Return to login page"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <span className="font-serif text-[10px] tracking-[0.25em] text-stone-500 font-bold block mb-0.5">Phantom Audio Systems</span>
            <h1 className="font-sans text-xl font-black text-[#F5F5F0] tracking-tight">FM Stereo Tuner <span className="text-[#FF4D00]">Model FM-801</span></h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => setIsAboutOpen(true)}
            className="px-3.5 py-1.5 bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded text-xs font-serif font-bold text-stone-400 hover:text-[#FF4D00] hover:bg-[#1c1c1c] transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF4D00]" /> ABOUT
          </button>

          <div className="px-3.5 py-1.5 bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded text-xs font-bold flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#FF4D00] shadow-[0_0_6px_#FF4D00]" />
            <span className="text-stone-300">Active: <strong className="text-[#FF4D00]">{userNickname.trim() || "Listener"}</strong></span>
          </div>

          <div className="flex items-center gap-4 px-4 py-2 bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded text-xs font-bold">
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${isDJOnAir ? "bg-[#FF4D00] shadow-[0_0_8px_#FF4D00]" : "bg-stone-700"}`} />
              <span className="text-stone-400 text-[9px] tracking-widest font-extrabold">ON-AIR</span>
            </div>
            <div className="h-3 w-[1px] bg-stone-700" />
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${isPlaying ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" : "bg-stone-700"}`} />
              <span className="text-stone-400 text-[9px] tracking-widest font-extrabold">POWER</span>
            </div>
          </div>
        </div>
      </header>

      {/* ═════ MAIN TWO-COLUMN LAYOUT ═════ */}
      <main className="flex-1 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 my-4 z-10 relative px-4 md:px-6">

        {/* ═══ LEFT COLUMN: ANALOG HARDWARE ═══ */}
        <div className="lg:col-span-6 space-y-5">

          {/* A. Station Dial */}
          <StationDial
            stations={STATIONS.map((st) => stationToUIData(st, undefined))}
            currentStation={stationUIData}
            onStationSelect={(s) => tuneToStation(STATIONS.findIndex((st) => st.frequency === s.frequency))}
          />

          {/* Decorative cassette deck; playback controls remain in the bottom dashboard. */}
          <CassetteTape
            isPlaying={isPlaying && !isDJOnAir}
            onPlayToggle={handlePlayPause}
            onStop={() => { if (audioRef.current) { audioRef.current.pause(); } setIsPlaying(false); }}
            trackName={isTuning ? "Tuning Noise" : activeSong.title}
            artistName={isTuning ? "Static Signal" : activeSong.artist}
            showControls={false}
          />

          {/* B. Playlist below the cassette: hardware on top, signal queue below. */}
          <div className="bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded-lg p-4 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#FF4D00]/20 to-transparent" />
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.06)] pb-2 mb-3">
              <span className="font-mono text-[9px] tracking-[0.15em] text-stone-400 font-extrabold flex items-center gap-2">
                <Disc3 size={12} className="text-[#FF4D00] animate-spin-slow" />
                Playlist · {stationSongs.length} tracks
              </span>
              <span className="font-mono text-[8px] text-stone-500 font-bold tracking-widest truncate max-w-[120px]">{activeStation.mood}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 overflow-y-auto custom-scrollbar pr-1">
              {stationSongs.map((track, idx) => {
                const isActive = activeSong?.title === track.title;
                return (
                  <button key={idx} onClick={() => selectTrackWithOptionalDj(idx, stationSongs)}
                    className={`flex items-center justify-between text-left p-1.5 rounded-md border text-[11px] cursor-pointer transition-all ${
                      isActive ? "bg-[#FF4D00]/10 border-[#FF4D00]/35 text-[#F5F5F0]" : "bg-[#090909] border-[rgba(255,255,255,0.03)] text-stone-400 hover:text-white hover:border-stone-800"
                    }`}>
                    <div className="flex items-center gap-1.5 truncate">
                      <span className={`font-mono text-[8px] font-bold ${isActive ? "text-[#FF4D00]" : "text-stone-600"}`}>{(idx + 1).toString().padStart(2, "0")}</span>
                      <div className="truncate">
                        <span className={`font-medium block truncate ${isActive ? "text-[#FF4D00]" : ""}`}>{track.title}</span>
                        <span className="text-[9px] text-stone-500 font-mono block truncate">{track.artist}</span>
                      </div>
                    </div>
                    {isActive && <span className="text-[8px] font-mono font-black text-[#FF4D00] shrink-0 ml-1">● ON</span>}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* ═══ RIGHT COLUMN: CONTENT & SOCIAL ═══ */}
        <div className="lg:col-span-6 space-y-5 h-full flex flex-col">

          {/* A. DJ Transcript / Telemetry Monologue */}
          <div className="bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded-lg p-4 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#FF4D00]/20 to-transparent" />
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.06)] pb-2 mb-3">
              <span className="font-mono text-[9px] tracking-[0.15em] text-stone-400 font-extrabold flex items-center gap-2">
                <Radio size={12} className="text-[#FF4D00] animate-pulse" />
                On-Air Transcript
              </span>
              <span className="font-mono text-[8px] text-stone-500 font-bold tracking-widest">AI Stream</span>
            </div>
            <div className="bg-[#070707] text-[#F5F5F0] rounded-md p-3 font-serif text-xs h-24 overflow-y-auto leading-relaxed shadow-inner border border-[rgba(255,255,255,0.04)] custom-scrollbar">
              <div className="text-[#FF4D00] text-[9px] font-black border-b border-[rgba(255,255,255,0.04)] pb-1 mb-2 tracking-widest flex justify-between font-mono">
                <span className="flex items-center gap-1">🎤 DJ Claudio</span>
                <span className="animate-pulse">● Live</span>
              </div>
              {isGeneratingScript ? (
                <p className="text-[11px] text-[#FF4D00] animate-pulse tracking-wide italic">
                  📡 Receiving broadcast stream...
                </p>
              ) : isDJOnAir ? (
                <div className="text-stone-300 font-semibold leading-relaxed">
                  <span>{djSubtitle}</span>
                  <span className="inline-block w-1.5 h-3 bg-[#FF4D00] ml-0.5 animate-pulse" />
                </div>
              ) : (
                <p className="text-stone-500 tracking-wide select-none text-[11px]">Tuner idle — monologue captures when studio triggers Live Voice.</p>
              )}
            </div>
          </div>

          {/* C. Chatroom & Voicemail Tabbed Panel */}
          <div className="bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded-lg shadow-xl overflow-hidden flex flex-col flex-1 min-h-[620px] relative">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#FF4D00]/20 to-transparent" />
            <div className="flex border-b border-[rgba(255,255,255,0.06)] bg-[#070707] text-xs font-mono font-bold">
              <button onClick={() => setActiveTab("chat")}
                className={`flex-1 py-3 px-3 flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer text-[11px] ${activeTab === "chat" ? "bg-[#111111] border-t-2 border-[#FF4D00] text-[#F5F5F0]" : "text-stone-500 hover:text-stone-300"}`}>
                <MessageSquare size={12} /> Chatroom
              </button>
              <button onClick={() => setActiveTab("call")}
                className={`flex-1 py-3 px-3 flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer text-[11px] ${activeTab === "call" ? "bg-[#111111] border-t-2 border-[#FF4D00] text-[#F5F5F0]" : "text-stone-500 hover:text-stone-300"}`}>
                <Mic size={12} /> Voicemail
              </button>
            </div>

            <div className="flex-1 min-h-0 p-4 overflow-y-auto bg-[#111111] custom-scrollbar flex flex-col justify-between">
              {activeTab === "chat" ? (
                <div className="flex flex-col h-full justify-between gap-3">
                  <div id="chat-messages-scroll" className="space-y-2 overflow-y-auto min-h-0 pr-1 flex-1 custom-scrollbar">
                    {chatFeed.map((msg) => {
                      const isSystem = msg.sender.includes("SYSTEM") || msg.sender.includes("NOTICE");
                      const isClaudio = msg.sender.includes("DJ");
                      let bgBubble = "bg-[#090909] border border-[rgba(255,255,255,0.03)]";
                      let senderColor = "text-stone-400";
                      if (isSystem) { bgBubble = "bg-[#1a0f08] border border-[#FF4D00]/20"; senderColor = "text-[#FF4D00] font-bold"; }
                      else if (isClaudio) { bgBubble = "bg-[#090909] border-l-2 border-l-[#FF4D00] border-[rgba(255,255,255,0.03)]"; senderColor = "text-[#FF4D00] font-bold"; }
                      return (
                        <div key={msg.id} className={`text-xs p-3 rounded-md ${bgBubble} hover:border-stone-800 transition-colors`}>
                          <div className="flex justify-between items-baseline mb-1">
                            <strong className={`font-mono font-black text-[10px] tracking-wider ${senderColor}`}>{msg.sender}</strong>
                            <span className="font-mono text-[9px] text-stone-500 font-bold">{msg.timestamp}</span>
                          </div>
                          <p className="text-stone-300 font-sans text-[11px] leading-relaxed">{msg.text}</p>
                        </div>
                      );
                    })}
                  </div>
                  {isGeneratingChat && (
                    <div className="flex items-center gap-2 text-[10px] text-stone-500 px-1 py-1 font-serif">
                      <ChatroomTyping /> <span>Listeners typing...</span>
                    </div>
                  )}
                  <form onSubmit={handleSendChat} className="flex gap-2 border-t border-[rgba(255,255,255,0.05)] pt-3 mt-auto shrink-0">
                    <input type="text" placeholder="Nickname..." value={userNickname} onChange={(e) => setUserNickname(e.target.value)} maxLength={16}
                      className="w-1/4 min-w-[70px] bg-[#070707] border border-[rgba(255,255,255,0.08)] rounded-md px-3 py-2 text-xs focus:outline-none focus:border-[#FF4D00]/50 text-[#F5F5F0] placeholder-stone-600 transition-colors" />
                    <input type="text" placeholder="Compose a witty comment..." value={userMsgInput} onChange={(e) => setUserMsgInput(e.target.value)} maxLength={100}
                      className="flex-1 bg-[#070707] border border-[rgba(255,255,255,0.08)] rounded-md px-3 py-2 text-xs focus:outline-none focus:border-[#FF4D00]/50 text-[#F5F5F0] placeholder-stone-600 transition-colors" />
                    <button type="submit" className="px-4 bg-[#FF4D00] hover:bg-[#FF6A2E] text-[#0A0A0A] rounded-md text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer font-mono tracking-wider shadow-md">
                      <Send size={11} /> Send
                    </button>
                  </form>
                </div>
              ) : (
                /* Voicemail / Broadcast tab */
                <div className="flex-1 min-h-0 flex flex-col justify-between overflow-hidden">
                  <div className="flex-1 space-y-3 overflow-y-auto pr-1 custom-scrollbar">
                    <div className="bg-[#1a0f08] p-4 border border-[#FF4D00]/20 rounded-md">
                      <h3 className="text-xs font-bold text-[#FF4D00] flex items-center gap-1.5 tracking-wide font-serif">
                        <Sparkles className="w-4 h-4 text-[#FF4D00]" /> AI Smart Playlist
                      </h3>
                      <p className="text-stone-400 text-xs mt-1.5 leading-relaxed">
                        Tell DJ Claudio what mood you're in, and he'll craft a personalized playlist just for you — using real music from Netease Cloud Music, QQ Music & YouTube.
                      </p>
                    </div>

                    {/* Voicemail Playlist Result */}
                    {showVoicemailResult && voicemailPlaylist.length > 0 && (
                      <div className="bg-[#0A0A0A] border border-[rgba(255,255,255,0.06)] rounded-md overflow-hidden">
                        <div className="bg-[#FF4D00] px-4 py-2.5 flex items-center justify-between">
                          <h3 className="text-xs font-bold text-white tracking-wide flex items-center gap-1.5 font-serif"><Sparkles className="w-3.5 h-3.5" /> {voicemailPlaylistName}</h3>
                          <button onClick={() => setShowVoicemailResult(false)} className="text-white/70 hover:text-white cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                        {voicemailDjReply && (
                          <div className="px-4 py-2.5 border-b border-[rgba(255,255,255,0.04)] bg-[#1a0f08]">
                            <p className="text-xs text-stone-400 leading-relaxed">🎤 <span className="text-[#FF4D00] font-bold">DJ Claudio:</span> {voicemailDjReply}</p>
                          </div>
                        )}
                        <div className="divide-y divide-[rgba(255,255,255,0.04)]">
                          {voicemailPlaylist.map((p: any, idx: number) => (
                            <div key={idx} className={`px-4 py-2 flex items-center gap-3 group transition-colors ${
                              isSmartPlaylistMode && p.available && p.audioUrl && activeSong?.audioUrl === p.audioUrl
                                ? "bg-[#1a0f08] border-l-2 border-l-[#FF4D00]" : p.available ? "bg-[#0A0A0A] hover:bg-[#141414]" : "bg-[#0A0A0A] opacity-50"}`}>
                              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0 ${p.available ? "bg-[#FF4D00] text-white" : "bg-stone-700 text-stone-500"}`}>{idx + 1}</span>
                              <div className="flex-1 min-w-0"><p className="text-xs font-medium text-[#F5F5F0] truncate">{p.title}</p><p className="text-[10px] text-stone-500 truncate">{p.artist}</p></div>
                              {p.available ? (
                                <>
                                  <button onClick={() => handlePlayPlaylistTrack(idx)} title="Play this track"
                                    className="w-6 h-6 rounded-full border border-[rgba(255,255,255,0.08)] bg-[#1c1c1c] hover:bg-[#FF4D00] hover:border-[#FF4D00] text-stone-400 hover:text-white flex items-center justify-center flex-shrink-0 cursor-pointer transition-all opacity-0 group-hover:opacity-100">
                                    <Play className="w-3 h-3 ml-0.5" />
                                  </button>
                                  <span className="text-[9px] text-emerald-500 font-bold flex-shrink-0 font-serif">✓</span>
                                </>
                              ) : <span className="text-[9px] text-red-500 flex-shrink-0 font-serif">✗</span>}
                            </div>
                          ))}
                        </div>
                        <div className="px-4 py-2 bg-[#111111] border-t border-[rgba(255,255,255,0.04)]">
                          <p className="text-[9px] text-stone-500 font-serif">{voicemailPlaylist.filter((p: any) => p.available).length}/{voicemailPlaylist.length} tracks available</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleSubmitVoicemail} className="space-y-3.5 border-t border-[rgba(255,255,255,0.05)] pt-4 mt-4">
                    <div>
                      <label className="block text-[10px] text-stone-500 tracking-wider mb-1.5 font-bold font-serif">Broadcast Nickname</label>
                      <input type="text" placeholder="e.g. Mengxuan, CyberRider" value={userNickname} onChange={(e) => setUserNickname(e.target.value)} maxLength={16} required
                        className="w-full bg-[#070707] border border-[rgba(255,255,255,0.08)] rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#FF4D00]/50 text-[#F5F5F0] font-serif" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-[10px] text-stone-500 tracking-wider font-bold font-serif">On-Air Voicemail Message</label>
                        <div className="relative">
                          <button type="button" onClick={() => { const next = !showQuickPrompts; setShowQuickPrompts(next); if (next) fetchQuickPrompts(); }}
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-sm border transition-all cursor-pointer font-serif ${showQuickPrompts ? "bg-[#FF4D00] text-white border-[#FF4D00]" : "bg-[#0A0A0A] text-stone-500 border-[rgba(255,255,255,0.08)] hover:border-[#FF4D00] hover:text-[#FF4D00]"}`}>⚡ Quick Prompts</button>
                          {showQuickPrompts && (
                            <div className="absolute right-0 top-full mt-1 w-72 bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded shadow-lg z-30 overflow-hidden max-h-48 overflow-y-auto custom-scrollbar">
                              {isLoadingQuickPrompts ? (
                                <div className="px-3 py-4 text-center"><span className="w-4 h-4 border-2 border-[#FF4D00]/30 border-t-[#FF4D00] rounded-full animate-spin inline-block mr-2 align-middle" /><span className="text-[10px] text-stone-500 font-serif">DJ is thinking...</span></div>
                              ) : quickPrompts.length > 0 ? (
                                quickPrompts.map((prompt, i) => (
                                  <button key={i} type="button" onClick={() => { setVoicemailBox(prompt); setShowQuickPrompts(false); }}
                                    className="w-full text-left px-3 py-2 text-[11px] text-stone-400 hover:bg-[#1a0f08] hover:text-[#FF4D00] border-b border-[rgba(255,255,255,0.04)] last:border-b-0 transition-colors cursor-pointer leading-relaxed">{prompt}</button>
                                ))
                              ) : <div className="px-3 py-3 text-[10px] text-stone-500 text-center font-serif">Failed to load prompts</div>}
                            </div>
                          )}
                        </div>
                      </div>
                      <textarea placeholder="e.g. Can you play some cozy jazz, I am drinking warm tea today..." value={voicemailBox}
                        onChange={(e) => setVoicemailBox(e.target.value)} maxLength={150} required rows={2}
                        className="w-full bg-[#070707] border border-[rgba(255,255,255,0.08)] rounded-md p-3 text-xs text-[#F5F5F0] focus:outline-none focus:border-[#FF4D00]/50 resize-none placeholder-stone-700 transition-colors leading-normal" />
                    </div>
                    <div className="space-y-2">
                      <button type="submit"
                        className="w-full bg-[#FF4D00] hover:bg-[#FF6A2E] disabled:bg-[#FF4D00]/65 text-[#0A0A0A] rounded-md font-sans text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer uppercase tracking-wider font-mono active:scale-95 py-3">
                        <Flame className="w-4 h-4 text-[#0A0A0A]" /> Broadcast Live Over Air
                      </button>
                      <button type="button" disabled={isGeneratingPlaylist || !voicemailBox.trim()} onClick={handleGeneratePlaylist}
                        className={`w-full font-bold py-2.5 rounded-md text-xs shadow-sm transition-all tracking-wider flex items-center justify-center gap-2 cursor-pointer font-serif ${isGeneratingPlaylist || !voicemailBox.trim() ? "bg-stone-700 text-stone-500 cursor-not-allowed" : "bg-[#0A0A0A] border border-[rgba(255,255,255,0.08)] hover:border-[#FF4D00]/50 text-stone-300 hover:text-[#FF4D00]"}`}>
                        {isGeneratingPlaylist ? (<><RefreshCw className="animate-spin" size={14} /> DJ Is Curating...</>) : (<><Sparkles className="w-4 h-4" /> Generate Smart Playlist</>)}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ═══ TRANSMISSION STATUS BRIDGE ═══ */}
        <section className="lg:col-span-12 bg-[#0d0d0d] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-3 shadow-xl relative overflow-hidden">
          <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#FF4D00] via-[#ff8a55] to-transparent" />
          <div className="flex items-center justify-between gap-3 mb-3 pl-2">
            <div className="flex items-center gap-2">
              <Radio size={12} className={`${isPlaying ? "text-[#FF4D00] animate-pulse" : "text-stone-600"}`} />
              <span className="font-mono text-[9px] tracking-[0.18em] text-stone-400 font-extrabold">TRANSMISSION STATUS</span>
            </div>
            <span className={`font-mono text-[8px] tracking-widest font-bold ${isDJOnAir ? "text-[#FF4D00]" : isPlaying ? "text-emerald-500" : "text-stone-600"}`}>
              {isDJOnAir ? "DJ ON AIR" : isPlaying ? "MUSIC PLAYING" : "STANDBY"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_minmax(240px,1.4fr)_1fr] items-center gap-4 pl-2">
            <div className="min-w-0">
              <span className="font-mono text-[8px] tracking-widest text-stone-600 block mb-1">NOW PLAYING</span>
              <p className="font-serif text-sm text-[#F5F5F0] truncate">{activeSong?.title || "—"}</p>
              <p className="font-mono text-[9px] text-stone-500 truncate">{activeSong?.artist || "Waiting for signal"}</p>
            </div>

            <div className="min-w-0">
              <div className="flex items-center justify-between font-mono text-[8px] text-stone-600 mb-1">
                <span>{formatPlaybackTime(playbackProgress)}</span>
                <span>{formatPlaybackTime(playbackDuration || activeSong?.duration || 0)}</span>
              </div>
              <div className="h-1.5 rounded-full bg-stone-900 overflow-hidden border border-[rgba(255,255,255,0.04)]">
                <div className="h-full rounded-full bg-gradient-to-r from-[#FF4D00] to-[#ff9c70] transition-[width] duration-300" style={{ width: `${playbackDuration > 0 ? Math.min(100, (playbackProgress / playbackDuration) * 100) : 0}%` }} />
              </div>
              <div className="flex items-center justify-center gap-2 mt-2">
                <span className={`h-1.5 w-1.5 rounded-full ${isDjEnabled ? "bg-[#FF4D00]" : "bg-stone-700"}`} />
                <span className="font-mono text-[8px] tracking-widest text-stone-500">DJ {isDjEnabled ? "ENABLED" : "BYPASSED"}</span>
                <span className="text-stone-800">·</span>
                <span className="font-mono text-[8px] tracking-widest text-stone-500">LIVE RESOLVER</span>
              </div>
            </div>

            <div className="min-w-0 md:text-right">
              <span className="font-mono text-[8px] tracking-widest text-stone-600 block mb-1">COMING UP NEXT</span>
              <p className="font-serif text-sm text-stone-300 truncate">{upcomingSong?.title || "—"}</p>
              <p className="font-mono text-[9px] text-stone-600 truncate">{upcomingSong?.artist || "No queued track"}</p>
            </div>
          </div>
        </section>

        {/* ═══ FULL-WIDTH BOTTOM DASHBOARD ═══ */}
        <div className="lg:col-span-12 bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded-lg p-4 space-y-4 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#FF4D00]/30 to-transparent" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Column 1: Main Playback */}
            <div className="flex flex-col h-full justify-between">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[9px] tracking-[0.15em] text-stone-500 font-extrabold">Main Playback</span>
                <button type="button" onClick={handleDjToggle} title={isDjEnabled ? "关闭 DJ 播报" : "开启 DJ 播报"}
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 font-mono text-[8px] font-extrabold tracking-wider transition-colors cursor-pointer ${isDjEnabled ? "border-[#FF4D00]/60 bg-[#FF4D00]/10 text-[#FF4D00]" : "border-stone-700 bg-stone-900 text-stone-500"}`}>
                  <Mic size={10} /> DJ {isDjEnabled ? "ON" : "OFF"}
                </button>
              </div>
              <div className="space-y-3 mt-auto">
                <div className="flex items-center gap-2">
                  <button onClick={handleSkipBack} title="Previous Track"
                    className="p-3 bg-[#161616] hover:bg-[#202020] border border-[rgba(255,255,255,0.05)] rounded-md hover:border-[#FF4D00]/20 text-stone-400 hover:text-[#FF4D00] transition-all duration-200 cursor-pointer active:scale-95 flex items-center justify-center flex-1">
                    <SkipBack size={14} />
                  </button>
                  <button onClick={handlePlayPause} title={isPlaying ? "Pause" : "Play"}
                    className="p-3 bg-[#FF4D00] hover:bg-[#FF6A2E] text-[#0A0A0A] rounded-md transition-all duration-300 cursor-pointer active:scale-95 flex items-center justify-center shadow-[0_0_12px_rgba(255,77,0,0.3)] w-12 shrink-0">
                    {isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
                  </button>
                  <button onClick={handleSkipForward} title="Next Track"
                    className="p-3 bg-[#161616] hover:bg-[#202020] border border-[rgba(255,255,255,0.05)] rounded-md hover:border-[#FF4D00]/20 text-stone-400 hover:text-[#FF4D00] transition-all duration-200 cursor-pointer active:scale-95 flex items-center justify-center flex-1">
                    <SkipForward size={14} />
                  </button>
                </div>
                <div className="text-center bg-[#090909] py-1.5 rounded border border-[rgba(255,255,255,0.02)]">
                  <span className="text-stone-500 font-mono text-[9px] font-bold tracking-widest">
                    Track {(currentSongIdx + 1).toString().padStart(2, "0")} / {stationSongs.length.toString().padStart(2, "0")}
                  </span>
                </div>
              </div>
            </div>

            {/* Column 2: FM Presets */}
            <div className="flex flex-col h-full justify-between">
              <span className="font-mono text-[9px] tracking-[0.15em] text-stone-500 font-extrabold mb-3 block">FM Presets</span>
              <div className="grid grid-cols-2 gap-2 mt-auto">
                {STATIONS.map((st, idx) => (
                  <button key={st.frequency} onClick={() => tuneToStation(idx)}
                    className={`py-2 px-2 rounded font-mono font-bold text-[10px] tracking-tight transition-all duration-300 cursor-pointer border ${
                      activeStationIdx === idx
                        ? "bg-[#FF4D00] text-[#0A0A0A] border-[#FF4D00] shadow-[0_0_8px_rgba(255,77,0,0.3)] scale-[1.02]"
                        : "bg-[#161616] text-stone-400 border-[rgba(255,255,255,0.04)] hover:text-[#FF4D00] hover:border-[#FF4D00]/30 hover:bg-[#1a1a1a]"
                    }`}>
                    P{idx + 1}: {st.frequency.toFixed(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Column 3: DJ Voice */}
            <div className="flex flex-col h-full justify-between">
              <span className="font-mono text-[9px] tracking-[0.15em] text-stone-500 font-extrabold mb-2.5 block">DJ Voice</span>
              <div className="relative mt-1">
                <select value={djVoice} onChange={(e) => { setDjVoice(e.target.value); playStaticNoise(0.08, 0.1); }}
                  className="w-full bg-[#161616] border border-[rgba(255,255,255,0.05)] hover:border-[#FF4D00]/30 rounded-md text-[9px] font-mono font-bold text-[#FF4D00] px-2.5 py-1.5 focus:ring-1 focus:ring-[#FF4D00] focus:border-[#FF4D00] outline-none cursor-pointer appearance-none">
                  {DJ_VOICES.map((v) => (<option key={v.id} value={v.id}>🔊 {v.label} — {v.desc}</option>))}
                </select>
                <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"><ChevronRight className="w-3 h-3 text-stone-500 rotate-90" /></div>
              </div>
              <div className="flex items-center gap-2 mt-auto pt-2">
                <span className="font-mono text-[8px] text-stone-500 font-black">Vol</span>
                <input type="range" min="0" max="1" step="0.05" value={djVolume}
                  onChange={(e) => setDjVolume(parseFloat(e.target.value))}
                  className="flex-1 accent-[#FF4D00] bg-stone-850 h-1.5 rounded-full appearance-none cursor-pointer hover:bg-stone-700 transition-colors" />
                <span className="font-mono text-[10px] text-[#FF4D00] font-bold w-7 text-right">{Math.round(djVolume * 100)}%</span>
              </div>
            </div>

            {/* Column 4: Master Volume */}
            <div className="flex flex-col h-full justify-between">
              <span className="font-mono text-[9px] tracking-[0.15em] text-stone-500 font-extrabold mb-2 block">Master Volume</span>
              <div className="flex items-center gap-4 mt-auto">
                <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="22" cy="22" r="18" className="stroke-stone-900" strokeWidth="3.5" fill="transparent" />
                    <circle cx="22" cy="22" r="18" className="stroke-[#FF4D00]" strokeWidth="3.5" fill="transparent"
                      strokeDasharray={2 * Math.PI * 18}
                      strokeDashoffset={2 * Math.PI * 18 * (1 - (isMuted ? 0 : volume))}
                      strokeLinecap="round" />
                  </svg>
                  <span className="absolute font-mono text-[9px] font-bold text-[#F5F5F0]">{isMuted ? "M" : Math.round(volume * 100) + "%"}</span>
                </div>
                <div className="flex-1 flex items-center gap-2">
                  <button onClick={handleMuteBtn} title={isMuted ? "Unmute" : "Mute"}
                    className="text-stone-500 hover:text-[#FF4D00] transition-colors cursor-pointer">
                    {isMuted ? <VolumeX size={14} className="text-[#FF4D00]" /> : <Volume2 size={14} />}
                  </button>
                  <input type="range" min="0" max="1" step="0.01" value={isMuted ? 0 : volume}
                    onChange={(e) => { const v = parseFloat(e.target.value); setVolume(v); if (isMuted && v > 0) setIsMuted(false); }}
                    className="flex-1 accent-[#FF4D00] bg-stone-850 h-1.5 rounded-full appearance-none cursor-pointer hover:bg-stone-700 transition-colors" />
                </div>
              </div>
            </div>
          </div>

          {/* Date, Time, Weather Row */}
          <div className="border-t border-[rgba(255,255,255,0.06)] pt-3 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-baseline gap-4 w-full sm:w-auto justify-between sm:justify-start">
              <div className="flex flex-col">
                <span className="font-mono text-[9px] tracking-widest text-stone-500 font-extrabold mb-1">{currentDate || "---"}</span>
                <span className="font-mono text-2xl font-black tracking-tight text-[#F5F5F0] drop-shadow-[0_0_4px_rgba(245,245,240,0.1)]">{currentTime || "--:--:--"}</span>
              </div>
            </div>
            <div className="flex items-center gap-3.5 bg-[#070707] border border-[rgba(255,255,255,0.04)] px-4 py-2.5 rounded-md shadow-inner">
              <Sun className="text-[#FF4D00] animate-pulse" size={20} />
              <div className="text-right">
                <div className="flex items-baseline justify-end gap-0.5 leading-none">
                  <span className="font-mono text-lg font-black text-[#F5F5F0]">{weather?.temp ?? "--"}</span>
                  <span className="text-[10px] text-stone-500 font-bold font-mono">°C</span>
                </div>
                <span className="font-mono text-[9px] text-stone-500 font-black block mt-0.5">
                  {weather?.condition || "Acquiring"} ·{" "}
                  {isEditingCity ? (
                    <form onSubmit={handleCitySearch} className="inline-flex items-center gap-1">
                      <input type="text" value={citySearch} onChange={(e) => setCitySearch(e.target.value)} placeholder="City..."
                        autoFocus maxLength={40}
                        className="w-[100px] bg-[#141414] border border-[#FF4D00] rounded-sm text-[9px] px-1.5 py-0.5 text-[#F5F5F0] focus:outline-none font-mono" />
                      <button type="submit" className="text-[9px] bg-[#FF4D00] text-white px-1.5 py-0.5 rounded-sm hover:bg-[#E04400] transition-colors cursor-pointer font-mono">OK</button>
                      <button type="button" onClick={() => { setIsEditingCity(false); setCitySearch(""); }} className="text-[9px] text-stone-500 hover:text-stone-300 cursor-pointer font-mono">✕</button>
                    </form>
                  ) : (
                    <span onClick={() => setIsEditingCity(true)} className="cursor-pointer hover:text-[#FF4D00] hover:underline transition-colors">
                      📍 {weather?.city || "Locating..."}
                    </span>
                  )}
                  {locationMode === "manual" && !isEditingCity && (
                    <button onClick={resetToAutoLocation} title="Reset to auto-detect" className="text-[#FF4D00] hover:text-[#CC4400] ml-1 cursor-pointer transition-colors">↺</button>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Signal Progress Bar */}
          <div className="relative h-2 bg-[#050505] rounded-full flex items-center justify-center border border-[rgba(255,255,255,0.02)] overflow-hidden">
            <div className="flex gap-1 w-full justify-between px-2.5 pointer-events-none opacity-85">
              {Array.from({ length: 42 }).map((_, i) => (
                <div key={i} className="h-1 w-1 bg-sky-500/80 rounded-full shadow-[0_0_4px_rgba(14,165,233,0.7)] animate-pulse"
                  style={{ animationDelay: `${(i * 0.05).toFixed(2)}s`, animationDuration: "1.4s" }} />
              ))}
            </div>
          </div>

          {/* Waveform Visualizer */}
          <div className="w-full"><Visualizer isPlaying={isPlaying} isDJOnAir={isDJOnAir} accentColor={activeStation.accentClass} /></div>
        </div>
      </main>

      {/* ═════ FOOTER ═════ */}
      <footer className="w-full max-w-7xl mx-auto border-t border-[rgba(255,255,255,0.06)] pt-3 flex flex-col sm:flex-row items-center justify-between text-[10px] text-stone-500 font-mono relative gap-2 z-10 pb-1 px-4 md:px-6">
        <div className="text-center sm:text-left font-bold tracking-widest"><span>Phantom receiver console · Serial 002-801-Fm</span></div>
        <div className="flex items-center gap-4 font-bold tracking-widest">
          <span>Powered by DeepSeek + Netease Cloud Music</span>
          <span className="h-1 w-1 bg-stone-700 rounded-full"></span>
          <span>© 2026 Mengxuan Audio Inc</span>
        </div>
      </footer>

      {/* ═════ ABOUT DIALOG ═════ */}
      {isAboutOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded-lg max-w-lg w-full p-6 shadow-2xl relative text-[#F5F5F0]">
            <button onClick={() => setIsAboutOpen(false)} className="absolute top-4 right-4 text-stone-500 hover:text-[#FF4D00] transition-colors cursor-pointer"><X className="w-5 h-5" /></button>
            <h2 className="text-lg font-bold flex items-center gap-2 mb-3 font-serif"><Radio className="w-5 h-5 text-[#FF4D00]" /> About Phantom FM</h2>
            <div className="space-y-4 text-xs text-stone-400 leading-relaxed">
              <p><strong className="text-[#F5F5F0]">Phantom FM</strong> is an immersive AI private radio station replica where the AI DJ acts as a real professional broadcaster: tuning, choosing songs, chatting on transition tracks, and accommodating direct listener voice requests.</p>
              <p className="border-l-2 border-[#FF4D00] pl-3 italic text-stone-500">"An AI private radio station that acts like a real DJ: choosing songs, speaking on air, taking listener calls, bridging tracks, and keeping the music going."</p>
              <div>
                <h4 className="font-bold text-[#F5F5F0] tracking-wide text-[10px] mb-1 font-serif">Interactive Features to Explore:</h4>
                <ul className="list-disc pl-5 space-y-1 text-stone-500">
                  <li><strong className="text-stone-300">FM Tuning Scales</strong>: Drag or click the analog frequency dial. Each frequency maps to a different mood, voice, and playlist theme.</li>
                  <li><strong className="text-stone-300">Voice Squelch Static</strong>: Web Audio API generates continuous white noise filtering effect dynamically when skipping songs or changing stations.</li>
                  <li><strong className="text-stone-300">Submit Voicemail Message</strong>: Send a voicemail or song request. Music auto-ducks, the studio red ON AIR sign activates, and DJ Claudio reads your question on-air!</li>
                </ul>
              </div>
              <div className="bg-[#0A0A0A] p-3 rounded border border-[rgba(255,255,255,0.06)] text-[10px] text-stone-500 font-serif">Built with React, Vite-Express middleware, Tailwind CSS, DeepSeek LLMs, and Volcengine TTS integrations.</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
