/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Pause, 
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
  Sliders,
  ChevronRight,
  Headphones
} from "lucide-react";
import { STATIONS, VIRTUAL_USERS } from "./data";
import { Station, Song, ChatMessage } from "./types";
import Visualizer from "./components/Visualizer";
import TapePlayer from "./components/TapePlayer";
import ChatroomTyping from "./components/ChatroomTyping";

export default function App() {
  // --- Audio / Video States ---
  const [activeStationIdx, setActiveStationIdx] = useState<number>(0);
  const [currentSongIdx, setCurrentSongIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.5);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // --- Claudio DJ Host States ---
  const [isDJOnAir, setIsDJOnAir] = useState<boolean>(false);
  const [djScript, setDjScript] = useState<string>("");
  const [djSubtitle, setDjSubtitle] = useState<string>("");
  const [djMoodText, setDjMoodText] = useState<string>("");
  const [trackIntro, setTrackIntro] = useState<string>("");
  const [isGeneratingScript, setIsGeneratingScript] = useState<boolean>(false);
  const [subtitleTypedIndex, setSubtitleTypedIndex] = useState<number>(0);

  // --- Chat & Listener Voicemail States ---
  const [chatFeed, setChatFeed] = useState<ChatMessage[]>([]);
  const [userNickname, setUserNickname] = useState<string>("");
  const [userMsgInput, setUserMsgInput] = useState<string>("");
  const [voicemailBox, setVoicemailBox] = useState<string>("");
  const [isGeneratingChat, setIsGeneratingChat] = useState<boolean>(false);
  const [chatInitialized, setChatInitialized] = useState<boolean>(false);
  
  // Pending user voicemails to read next
  const [queuedVoicemails, setQueuedVoicemails] = useState<string[]>([]);
  const [activeVoicemail, setActiveVoicemail] = useState<string | null>(null);

  // --- UI Interactivity ---
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);
  const [isTuning, setIsTuning] = useState<boolean>(false);
  const [tuningFrequency, setTuningFrequency] = useState<number>(88.1);
  const [activeTab, setActiveTab] = useState<"chat" | "call">("chat");

  // --- DJ Voice Selection ---
  const [djVoice, setDjVoice] = useState<string>("en_female_nadia_tips_emo_v2_mars_bigtts");

  // --- Voicemail Playlist Generation ---
  const [isGeneratingPlaylist, setIsGeneratingPlaylist] = useState<boolean>(false);
  const [voicemailPlaylist, setVoicemailPlaylist] = useState<Song[]>([]);
  const [voicemailDjReply, setVoicemailDjReply] = useState<string>("");
  const [voicemailPlaylistName, setVoicemailPlaylistName] = useState<string>("");
  const [showVoicemailResult, setShowVoicemailResult] = useState<boolean>(false);
  const [resolvedTracks, setResolvedTracks] = useState<Record<number, Song[]>>({});

  const DJ_VOICES = [
    { id: "en_female_nadia_tips_emo_v2_mars_bigtts", label: "Nadia", desc: "Female · Emotional" },
    { id: "en_male_tim_uranus_bigtts", label: "Tim", desc: "Male · Deep" },
    { id: "en_female_dacey_uranus_bigtts", label: "Dacey", desc: "Female · Warm" },
  ];

  // --- Refs for HTML5 Audio & TTS ---
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);
  // Refs to avoid stale closures in event handlers
  const activeStationIdxRef = useRef(activeStationIdx);
  const currentSongIdxRef = useRef(currentSongIdx);
  const isPlayingRef = useRef(isPlaying);
  const resolvedTracksRef = useRef(resolvedTracks);
  const tuningTimeoutRef = useRef<number | null>(null);
  activeStationIdxRef.current = activeStationIdx;
  currentSongIdxRef.current = currentSongIdx;
  isPlayingRef.current = isPlaying;
  resolvedTracksRef.current = resolvedTracks;

  const activeStation = STATIONS[activeStationIdx];
  const stationSongs = resolvedTracks[activeStationIdx] || activeStation.songs;
  const activeSong = stationSongs[currentSongIdx] || activeStation.songs[0];

  // Load real tracks from yt-dlp backend on mount
  useEffect(() => {
    async function loadRealTracks() {
      for (let i = 0; i < STATIONS.length; i++) {
        const station = STATIONS[i];
        const queries = station.songs.map(
          (s) => `${s.title} - ${s.artist}`
        );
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
              duration: station.songs.find((s) =>
                `${s.title} - ${s.artist}` === t.query
              )?.duration || 300,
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

  // Ensure audio src always matches activeSong
  useEffect(() => {
    if (audioRef.current && activeSong?.audioUrl) {
      const currentSrc = audioRef.current.currentSrc || "";
      if (!currentSrc.includes(activeSong.audioUrl)) {
        console.log("[audio] updating src:", activeSong.title, "→", activeSong.audioUrl.slice(0, 60) + "...");
        audioRef.current.src = activeSong.audioUrl;
        audioRef.current.load();
      }
    }
  }, [activeSong]);

  // Initialize Audio Element
  useEffect(() => {
    audioRef.current = new Audio();
    console.log("[audio] Audio element created");

    // Automatically skip to DJ or Next Song when current song ends
    const handleSongEnded = () => {
      console.log("[audio] Song ended, auto-advancing to next track");
      const idx = activeStationIdxRef.current;
      const songs = resolvedTracksRef.current[idx] || STATIONS[idx].songs;
      const nextIdx = (currentSongIdxRef.current + 1) % songs.length;
      const nextSong = songs[nextIdx];

      // Update song index
      setCurrentSongIdx(nextIdx);

      // Immediately play next song
      if (audioRef.current && nextSong?.audioUrl) {
        audioRef.current.src = nextSong.audioUrl;
        audioRef.current.load();
        if (isPlayingRef.current) {
          audioRef.current.play().catch((err) => console.warn("[audio] auto-play blocked:", err.message));
        }
      }
    };

    audioRef.current.addEventListener("ended", handleSongEnded);

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener("ended", handleSongEnded);
        audioRef.current.pause();
      }
      if (ttsAudioRef.current) {
        ttsAudioRef.current.pause();
        ttsAudioRef.current.src = "";
      }
      window.speechSynthesis.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ref to hold latest triggerDJOnAirTransition (avoids stale closure)
  const triggerDJRef = useRef<((voicemail?: string | null) => void) | null>(null);

  // Sync volume / mute controls
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume * (isDJOnAir ? 0.15 : 1); // Duck volume when DJ is speaking
    }
  }, [volume, isMuted, isDJOnAir]);

  // Handle active station and song change
  useEffect(() => {
    if (audioRef.current) {
      const currentSrc = audioRef.current.src || "";
      const targetUrl = activeSong.audioUrl;
      // Only change src if it's different — avoids interrupting playback
      if (targetUrl && !currentSrc.includes(targetUrl)) {
        audioRef.current.src = targetUrl;
        audioRef.current.load();
      }
      if (isPlaying && !isDJOnAir) {
        audioRef.current.play().catch((err) => console.log("Audio play deferred:", err));
      }
    }
  }, [activeStationIdx, currentSongIdx]);

  // Autoscroll chat bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatFeed]);

  // Typewriter effect for DJ speech subtitles
  useEffect(() => {
    if (!isDJOnAir || !djScript) {
      setDjSubtitle("");
      setSubtitleTypedIndex(0);
      return;
    }

    if (subtitleTypedIndex < djScript.length) {
      const timer = setTimeout(() => {
        setDjSubtitle((prev) => prev + djScript[subtitleTypedIndex]);
        setSubtitleTypedIndex((prev) => prev + 1);
      }, 35); // simulated speed of voice reading
      return () => clearTimeout(timer);
    }
  }, [isDJOnAir, djScript, subtitleTypedIndex]);

  // Play mouse-click MP3 sound for all UI button interactions
  const clickAudioCache = useRef<HTMLAudioElement | null>(null);

  const playStaticNoise = (_durationSec = 1.0, volumeLevel = 0.12) => {
    try {
      // Reuse a single Audio element for responsive clicks
      if (!clickAudioCache.current) {
        clickAudioCache.current = new Audio('/click.mp3');
      }
      const audio = clickAudioCache.current;
      audio.volume = volumeLevel;
      audio.currentTime = 0;
      audio.play().catch(() => {});
    } catch (e) {
      console.warn("Click sound failed:", e);
    }
  };

  // --- Primary Broadcast transition engine ---
  const triggerDJOnAirTransition = async (forceWithVoicemail: string | null = null) => {
    // Prevent overlapping transitions (rapid clicks, multiple triggers)
    if (isDJOnAir || isGeneratingScript) {
      console.log("[DJ] transition blocked — already on air or generating script");
      return;
    }
    console.log("[DJ] triggerDJOnAirTransition called");

    // 1. Duck or stop current music track
    if (audioRef.current) {
      audioRef.current.volume = volume * 0.15;
    }

    // 2. Play click sound
    playStaticNoise(0.08, 0.1);
    setIsDJOnAir(true);
    setDjScript("");
    setDjSubtitle("");
    setDjMoodText("Connecting...");
    setIsGeneratingScript(true);

    // Get a voicemail from standard queues if none was forced
    let selectedVoicemail = forceWithVoicemail;
    if (!selectedVoicemail && queuedVoicemails.length > 0) {
      selectedVoicemail = queuedVoicemails[0];
      setQueuedVoicemails((prev) => prev.slice(1));
    }
    setActiveVoicemail(selectedVoicemail);

    // 3. Select next song
    const songs = resolvedTracks[activeStationIdx] || activeStation.songs;
    const nextSongIdx = (currentSongIdx + 1) % songs.length;
    const nextSong = songs[nextSongIdx];

    // 4. Query Express Backend server for DJ script
    try {
      console.log("[DJ] fetching script from backend...");
      const response = await fetch("/api/dj/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frequency: activeStation.frequency,
          stationName: activeStation.name,
          stationMood: activeStation.mood,
          currentSong: activeSong.title,
          nextSong: nextSong.title,
          userMessage: selectedVoicemail,
        }),
      });

      const data = await response.json();
      console.log("[DJ] backend response:", data.script ? "has script" : "no script", data.error || "");
      setIsGeneratingScript(false);

      const scriptText = data.script || data.fallback?.script || "";
      if (scriptText) {
        setDjScript(scriptText);
        setDjMoodText(data.moodText || data.fallback?.moodText || "Good Vibe");
        setTrackIntro(data.trackIntro || data.fallback?.trackIntro || "");

        setChatFeed((prev) => [
          ...prev,
          {
            id: `claudio-${Date.now()}`,
            sender: `📻 DJ Claudio (${activeStation.accentClass.toUpperCase()})`,
            text: `[ON AIR]: ${scriptText}`,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            avatarSeed: "claudio_face",
          },
        ]);

        speakScriptOutLoud(scriptText, () => {
          transitionBackToMusic(nextSongIdx);
        });
      } else {
        throw new Error("Empty script returned");
      }
    } catch (err) {
      console.error("[DJ] Backend request failed, executing fallback broadcast:", err);
      setIsGeneratingScript(false);
      const fallbackMsg = "Looks like a little friction on our antenna lines folks, but DJ Claudio is here and keeping the tape turning. Moving on to our next hot tune!";
      setDjScript(fallbackMsg);
      setDjMoodText("Friction Squeezed");
      speakScriptOutLoud(fallbackMsg, () => {
        transitionBackToMusic(nextSongIdx);
      });
    }
  };

  // Keep ref updated with latest function
  triggerDJRef.current = triggerDJOnAirTransition;

  // Map station frequency to voice type
  const speakScriptOutLoud = async (text: string, onEndCallback: () => void) => {
    // Stop any previous TTS audio
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      ttsAudioRef.current.src = "";
    }

    try {
      console.log("[TTS] requesting synthesis...");
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voiceType: djVoice }),
      });

      if (!res.ok) {
        throw new Error(`TTS API error ${res.status}`);
      }

      const data = await res.json();
      if (!data.ttsUrl) {
        throw new Error("No ttsUrl returned");
      }

      console.log("[TTS] playing:", data.ttsUrl);
      const ttsAudio = new Audio(data.ttsUrl);
      ttsAudioRef.current = ttsAudio;

      ttsAudio.onended = () => {
        console.log("[TTS] playback finished");
        onEndCallback();
      };

      ttsAudio.onerror = (e) => {
        console.warn("[TTS] playback error:", e);
        onEndCallback();
      };

      await ttsAudio.play();
    } catch (err) {
      console.warn("[TTS] failed, falling back to browser speech:", err);
      // Fallback to browser speech synthesis
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = onEndCallback;
      utterance.onerror = () => onEndCallback();
      window.speechSynthesis.speak(utterance);
    }
  };

  const transitionBackToMusic = (nextSongIdx: number) => {
    setIsDJOnAir(false);
    setActiveVoicemail(null);
    setCurrentSongIdx(nextSongIdx);
    
    // Play click sound
    playStaticNoise(0.08, 0.1);

    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.volume = volume; // Restore full user volume setting
        if (isPlayingRef.current) {
          audioRef.current.play().catch((_) => {});
        }
      }
    }, 400);
  };

  // --- Standard Button Handlers ---
  const handlePlayPause = () => {
    const nextPlayState = !isPlaying;
    setIsPlaying(nextPlayState);

    if (audioRef.current) {
      // Ensure src is set before playing (new Audio() starts with empty src)
      const currentSrc = audioRef.current.src || "";
      const expectedPath = activeSong?.audioUrl || "";
      if (!currentSrc || !currentSrc.includes(expectedPath)) {
        if (activeSong?.audioUrl) {
          console.log("[audio] setting src on play click:", activeSong.title);
          audioRef.current.src = activeSong.audioUrl;
          audioRef.current.load();
        }
      }

      if (nextPlayState) {
        audioRef.current.volume = isMuted ? 0 : volume * (isDJOnAir ? 0.15 : 1);
        audioRef.current.play().then(() => {
          console.log("[audio] playback started");
        }).catch((err) => {
          console.warn("[audio] playback blocked:", err.message);
        });
      } else {
        audioRef.current.pause();
        console.log("[audio] playback paused");
      }
    }
  };

  const handleSkipForward = () => {
    // Guard against rapid clicks — prevent overlapping DJ transitions
    if (isDJOnAir || isGeneratingScript) return;
    // Intercept with beautiful DJ transition introducing next song!
    triggerDJOnAirTransition();
  };

  const handleMuteBtn = () => {
    setIsMuted(!isMuted);
  };

  // Switch Stations (Analog tuning mode)
  const tuneToStation = (stationIndex: number) => {
    if (stationIndex === activeStationIdx) return;

    // Guard against rapid station switching — clear previous tuning timeout
    if (tuningTimeoutRef.current) {
      clearTimeout(tuningTimeoutRef.current);
      tuningTimeoutRef.current = null;
    }

    setIsTuning(true);
    setTuningFrequency(STATIONS[stationIndex].frequency);

    // Play click sound
    playStaticNoise(0.08, 0.1);

    // Interrupt existing DJ talks
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      ttsAudioRef.current.src = "";
    }
    window.speechSynthesis.cancel();
    setIsDJOnAir(false);

    tuningTimeoutRef.current = window.setTimeout(() => {
      tuningTimeoutRef.current = null;
      setActiveStationIdx(stationIndex);
      setCurrentSongIdx(0);
      setIsTuning(false);

      // Only auto-trigger DJ intro if music was actually playing
      if (isPlayingRef.current) {
        setTimeout(() => {
          triggerDJOnAirTransition();
        }, 300);
      }
    }, 800);
  };

  // Custom dial Slider handling
  const handleSliderTuningChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetFreq = parseFloat(e.target.value);
    setTuningFrequency(targetFreq);

    // Find the closest configured station
    let closestStationIndex = 0;
    let minDiff = 999;
    
    STATIONS.forEach((st, idx) => {
      const diff = Math.abs(st.frequency - targetFreq);
      if (diff < minDiff) {
        minDiff = diff;
        closestStationIndex = idx;
      }
    });

    // If within close tuning circle (0.3 MHz), auto-snap/lock!
    if (minDiff <= 0.3) {
      if (closestStationIndex !== activeStationIdx && !isTuning) {
        tuneToStation(closestStationIndex);
      }
    } else {
      // Click sound
      playStaticNoise(0.08, 0.1);
    }
  };

  // --- AI Chatroom Message Generation ---

  const generateChatroomMessages = async (
    trigger: "user_message" | "ambient" | "seed",
    userMessage?: string
  ) => {
    // Guard against overlapping generations
    if (isGeneratingChat) return;
    setIsGeneratingChat(true);

    try {
      // Build recent chat context (last 8 messages)
      const recentChat = chatFeed.slice(-8).map((m) => ({
        sender: m.sender,
        text: m.text,
        isVoicemail: m.isVoicemail,
      }));

      const response = await fetch("/api/chatroom/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frequency: activeStation.frequency,
          stationName: activeStation.name,
          stationMood: activeStation.mood,
          currentSongTitle: activeSong?.title || "",
          currentSongArtist: activeSong?.artist || "",
          lastDjScript: djScript ? djScript.slice(0, 200) : undefined,
          recentChat,
          trigger,
          userMessage: userMessage || undefined,
          userNickname: userNickname.trim() || undefined,
          stationIdx: activeStationIdx,
          messageCount: trigger === "seed" ? 3 : 2,
        }),
      });

      const data = await response.json();
      const newMessages: ChatMessage[] = (data.messages || []).map(
        (m: { sender: string; text: string; avatarSeed: string }, index: number) => ({
          id: `ai-${Date.now()}-${index}`,
          sender: m.sender,
          text: m.text,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          avatarSeed: m.avatarSeed,
        })
      );

      // Stagger the messages for natural feel
      if (newMessages.length > 0) {
        setChatFeed((prev) => [...prev, newMessages[0]]);

        for (let i = 1; i < newMessages.length; i++) {
          await new Promise((resolve) => setTimeout(resolve, 1200 + Math.random() * 1500));
          setChatFeed((prev) => [...prev, newMessages[i]]);
        }
      }
    } catch (err) {
      console.error("[chatroom] fetch failed:", err);
    } finally {
      setIsGeneratingChat(false);
    }
  };

  // Seed initial AI chat messages when station changes
  useEffect(() => {
    // Small delay to let station data settle
    const timer = setTimeout(() => {
      generateChatroomMessages("seed");
      setChatInitialized(true);
    }, 500);
    return () => clearTimeout(timer);
  }, [activeStationIdx]);

  // Ambient chat loop — virtual users chat unprompted every 18-45 seconds
  useEffect(() => {
    if (!chatInitialized) return;

    let ambientTimer: number | null = null;

    const scheduleNext = () => {
      const delay = 18000 + Math.random() * 27000; // 18-45 seconds
      ambientTimer = window.setTimeout(() => {
        if (!isDJOnAir && !isGeneratingChat) {
          generateChatroomMessages("ambient");
        }
        scheduleNext();
      }, delay);
    };

    scheduleNext();

    return () => {
      if (ambientTimer) clearTimeout(ambientTimer);
    };
  }, [chatInitialized, activeStationIdx, isDJOnAir, isGeneratingChat]);

  // --- Interaction Submissions ---

  // Post simple user chat comment — triggers AI-powered virtual user responses
  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userMsgInput.trim()) return;

    const nickname = userNickname.trim() || "Guest Listener";
    const newMsg: ChatMessage = {
      id: `chat-${Date.now()}`,
      sender: nickname,
      text: userMsgInput.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      avatarSeed: nickname.toLowerCase(),
    };

    setChatFeed((prev) => [...prev, newMsg]);
    const sentMessage = userMsgInput.trim();
    setUserMsgInput("");

    // Trigger AI virtual user responses
    generateChatroomMessages("user_message", sentMessage);
  };

  // Broadcast Call/Voicemail directly on Air!
  const handleSubmitVoicemail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!voicemailBox.trim()) return;

    const callerName = userNickname.trim() || "Caller Live";
    const messageText = voicemailBox.trim();

    // Play click sound
    playStaticNoise(0.08, 0.1);

    // 1. Post notification in Chat
    setChatFeed((prev) => [
      ...prev,
      {
        id: `vm-notif-${Date.now()}`,
        sender: "SYSTEM STUDIO NOTICE",
        text: `📞 LIVE CALL IN: Listener "${callerName}" submitted a voicemail! [Message reads: "${messageText}"]. Broadcasting to DJ booth.`,
        isVoicemail: true,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        avatarSeed: "phone",
      },
    ]);

    // Clear form
    setVoicemailBox("");

    // 2. Instantly interrupt current music and force DJ Claudio to read & respond on air!
    // This creates an incredibly interactive magic response mechanism.
    const fullVoicemail = `Sent by live listener "${callerName}": "${messageText}"`;
    triggerDJOnAirTransition(fullVoicemail);
  };

  // Generate a personalized playlist from voicemail request and auto-play
  const handleGeneratePlaylist = async () => {
    const msg = voicemailBox.trim();
    if (!msg) return;

    setIsGeneratingPlaylist(true);
    playStaticNoise(0.08, 0.1);

    try {
      const res = await fetch("/api/voicemail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userMessage: msg,
          frequency: activeStation.frequency,
          stationName: activeStation.name,
          stationMood: activeStation.mood,
          djPersona: activeStation.name,
          currentSong: activeSong?.title || "",
        }),
      });

      if (!res.ok) throw new Error("Voicemail API failed");
      const data = await res.json();

      if (!data.playlist?.length) {
        alert("DJ couldn't find matching songs. Try a different request!");
        setIsGeneratingPlaylist(false);
        return;
      }

      // Map API response to Song[] — only include playable tracks for the station queue
      const playableSongs: Song[] = data.playlist
        .filter((p: any) => p.available && p.audioUrl)
        .map((p: any, idx: number) => ({
          id: `vm-${Date.now()}-${idx}`,
          title: p.title,
          artist: p.artist,
          duration: p.duration || 240,
          audioUrl: p.audioUrl,
        }));

      // Store the full playlist (including unavailable) for display
      setVoicemailPlaylist(data.playlist);
      setVoicemailDjReply(data.djReply || "");
      setVoicemailPlaylistName(data.playlistName || "DJ Claudio's Picks");
      setShowVoicemailResult(true);

      if (!playableSongs.length) {
        alert("DJ couldn't find playable songs for this request. Try a different mood or artist!");
        setIsGeneratingPlaylist(false);
        return;
      }

      // Replace current station's tracks with the playable playlist
      setResolvedTracks((prev) => ({ ...prev, [activeStationIdx]: playableSongs }));
      setCurrentSongIdx(0);
      setIsPlaying(true);

      // Immediately set audio src and start playing (don't wait for React re-render cycle)
      if (audioRef.current && playableSongs[0]?.audioUrl) {
        audioRef.current.src = playableSongs[0].audioUrl;
        audioRef.current.load();
        audioRef.current.volume = isMuted ? 0 : volume;
        audioRef.current.play().catch((err) => console.warn("[audio] autoplay blocked:", err.message));
      }

      // Post to chat
      const callerName = userNickname.trim() || "Anonymous";
      setChatFeed((prev) => [
        ...prev,
        {
          id: `vm-playlist-${Date.now()}`,
          sender: "SYSTEM STUDIO NOTICE",
          text: `🎵 PLAYLIST GENERATED for "${callerName}": "${data.playlistName}" (${playableSongs.length}/${data.playlist.length} playable). DJ Claudio is introducing your mix now!`,
          isVoicemail: true,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          avatarSeed: "music",
        },
      ]);

      setVoicemailBox("");

      // DJ introduces the playlist
      const introText = data.djReply || "Hey there! Here's a special playlist just for you.";
      setDjScript(introText);
      setDjMoodText(data.playlistName || "Custom Mix");
      setTrackIntro(`Now playing: ${data.introTrack || playableSongs[0]?.title || ""}`);

      // Slight delay to let audio src update, then DJ speaks
      setTimeout(() => {
        setIsDJOnAir(true);
        if (audioRef.current) {
          audioRef.current.volume = volume * 0.15;
        }
        speakScriptOutLoud(introText, () => {
          // After DJ finishes, resume music
          setIsDJOnAir(false);
          setDjSubtitle("");
          setSubtitleTypedIndex(0);
          if (audioRef.current) {
            audioRef.current.volume = isMuted ? 0 : volume;
            audioRef.current.play().catch(() => {});
          }
        });
      }, 800);

    } catch (err) {
      console.error("[voicemail] playlist generation failed:", err);
      alert("Failed to generate playlist. Please try again.");
    } finally {
      setIsGeneratingPlaylist(false);
    }
  };

  return (
    <div id="application-root" className="min-h-screen bg-[#EBEBEB] text-[#222222] select-none pb-12 font-sans overflow-x-hidden relative">
      
      {/* HEADER SECTION IN BRAUN DESIGN */}
      <header id="header" className="max-w-7xl mx-auto w-full px-6 py-8 flex justify-between items-start border-b border-[#CCCCCC] mb-12 relative z-10">
        <div>
          <h1 className="text-xs font-bold tracking-[0.2em] uppercase text-[#777777] font-sans">Phantom Audio Systems</h1>
          <h2 className="text-2xl font-light tracking-tight text-[#222222] mt-1 font-sans">
            FM Stereo Tuner <span className="font-semibold text-[#FF5F00]">Model FM-801</span>
          </h2>
        </div>
        <div className="flex items-center gap-6">
          <button
            onClick={() => setIsAboutOpen(true)}
            className="text-xs bg-[#F5F5F5] hover:bg-[#EAEAEA] border border-[#CCCCCC] text-[#444444] transition-all font-mono py-1.5 px-3.5 rounded-sm flex items-center gap-1 shadow-sm cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF5F00]" />
            WHAT IS THIS?
          </button>
          
          <div className="flex flex-col items-end">
            <div className="flex space-x-3 mb-1">
              {/* Glowing On Air LED Bulb */}
              <div 
                className={`w-3 h-3 rounded-full transition-all duration-500 ${
                  isDJOnAir 
                    ? "bg-[#FF5F00] shadow-[0_0_8px_rgba(255,95,0,0.8)]" 
                    : "bg-[#CCCCCC]"
                }`} 
              />
              <div 
                className={`w-3 h-3 rounded-full transition-all duration-500 ${
                  isPlaying ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-[#CCCCCC]"
                }`} 
              />
            </div>
            <span className="text-[9px] uppercase tracking-widest font-bold text-[#999999] font-mono">
              On-Air / Power
            </span>
          </div>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <main id="main-section" className="max-w-7xl mx-auto px-4 md:px-6 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        
        {/* LEFT COLUMN: THE PHYSICAL VINTAGE RADIO CONSOLE */}
        <div id="retro-console-layout" className="lg:col-span-7 flex flex-col gap-6">
          
          <div className="bg-[#F0F0F0] border border-[#CCCCCC] rounded-md p-6 shadow-md relative overflow-hidden flex flex-col justify-between gap-6 font-sans text-[#222222]">

            {/* DYNAMIC RADIO TUNER VIEWPORT (DIAL SCALE MECHANISM) */}
            <div>
              <div id="retro-radio-dashboard" className="relative bg-[#DEDEDE] border border-[#CCCCCC] rounded-sm h-48 flex items-end px-12 pb-6 overflow-hidden shadow-inner w-full">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-[#0000000a] to-transparent pointer-events-none"></div>
                
                {/* Dial Scale Tick graduation marks */}
                <div className="flex w-full justify-between items-end relative z-10 px-4">
                  <div className="flex flex-col items-center">
                    <div className="h-16 w-[1px] bg-[#777777] mb-2"></div>
                    <span className="text-[10px] font-bold text-[#666666] font-mono">88</span>
                  </div>
                  <div className="flex flex-col items-center opacity-40">
                    <div className="h-8 w-[1px] bg-[#999999] mb-2"></div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="h-16 w-[1px] bg-[#777777] mb-2"></div>
                    <span className="text-[10px] font-bold text-[#666666] font-mono">92</span>
                  </div>
                  <div className="flex flex-col items-center opacity-40">
                    <div className="h-8 w-[1px] bg-[#999999] mb-2"></div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="h-24 w-[1px] bg-[#777777] mb-2"></div>
                    <span className="text-[10px] font-bold text-[#666666] font-mono">96</span>
                  </div>
                  <div className="flex flex-col items-center opacity-40">
                    <div className="h-8 w-[1px] bg-[#999999] mb-2"></div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="h-16 w-[1px] bg-[#777777] mb-2"></div>
                    <span className="text-[10px] font-bold text-[#666666] font-mono">100</span>
                  </div>
                  <div className="flex flex-col items-center opacity-40">
                    <div className="h-8 w-[1px] bg-[#999999] mb-2"></div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="h-24 w-[1px] bg-[#777777] mb-2"></div>
                    <span className="text-[10px] font-bold text-[#666666] font-mono">104</span>
                  </div>
                  <div className="flex flex-col items-center opacity-40">
                    <div className="h-8 w-[1px] bg-[#999999] mb-2"></div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="h-16 w-[1px] bg-[#777777] mb-2"></div>
                    <span className="text-[10px] font-bold text-[#666666] font-mono">108</span>
                  </div>
                </div>

                {/* Sweeping analog needle corresponding to frequency */}
                <div 
                  className="absolute bottom-0 w-[3px] h-[160px] bg-[#FF5F00] shadow-[0_0_12px_rgba(255,95,0,0.5)] z-20 transition-all duration-300"
                  style={{ left: `calc(${((tuningFrequency - 85.0) / (110.0 - 85.0)) * 100}% - 1.5px)` }}
                />
              </div>

              {/* Station feedback info beneath scale */}
              <div className="mt-4 flex justify-between items-center px-1">
                <div className="flex items-baseline space-x-2">
                  <span className="text-5xl font-light tracking-tighter text-[#111111] font-mono tabular-nums">
                    {tuningFrequency.toFixed(1)}
                  </span>
                  <span className="text-xl font-medium text-[#777777] font-mono">MHz</span>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[#999999] font-mono">Current Station</p>
                  <p className="text-sm font-semibold text-[#222222] truncate max-w-[260px] font-sans">
                    {isTuning ? "Tuning radio frequency..." : activeStation.name}
                  </p>
                </div>
              </div>
            </div>

            {/* AI HOST MONOLOGUE LCD (SUBTITLE BOX) */}
            <div className="bg-[#EAEAEA] border border-[#CCCCCC] rounded-sm p-4 shadow-inner relative">
              <div className="text-[9px] font-mono text-[#777777] uppercase tracking-wider mb-2 flex items-center gap-1">
                <Headphones className="w-3 h-3 text-[#FF5F00]" /> Live Telemetry Monologues: On-Air Transcript
              </div>
              
              <div className="bg-[#F0F0F0] rounded-sm border border-[#D5D5D5] p-3 min-h-[64px] flex flex-col justify-center">
                {isGeneratingScript ? (
                  <p className="text-xs font-mono text-[#FF5F00] animate-pulse tracking-wide italic">
                    📡 Receiving synthesized broadcast stream from Phantom studio...
                  </p>
                ) : isDJOnAir ? (
                  <div id="live-captions" className="font-mono text-xs text-[#222222] leading-relaxed max-h-[85px] overflow-y-auto">
                    <span>{djSubtitle}</span>
                    <span className="inline-block w-1.5 h-3 bg-[#FF5F00] ml-0.5 animate-pulse" />
                  </div>
                ) : (
                  <p className="text-xs font-mono text-[#888888] tracking-wide select-none">
                    Tuner idle. Monologues capture when studio triggers Live Voice Transition.
                  </p>
                )}
              </div>
            </div>

            {/* CASSETTE TAPE PLAYBACK COMPONENT */}
            <div id="retro-tape-reels" className="w-full">
              <TapePlayer
                isPlaying={isPlaying && !isDJOnAir}
                accentColor={activeStation.accentClass}
                tapeLabel={isTuning ? "TUNING NOISE" : activeSong.title}
                artistLabel={isTuning ? "STATIC SIGNAL" : activeSong.artist}
              />
            </div>

            {/* MAIN COMPONENT SLIDERS & CONTROLS BENTO BOARD */}
            <div className="border-t border-[#CCCCCC] pt-6 grid grid-cols-1 md:grid-cols-5 gap-6">
              
              {/* Main controls (Power / Play / Next) */}
              <div className="space-y-4">
                <label className="text-[10px] uppercase font-bold text-[#999999] tracking-widest block font-mono">
                  Main Playback
                </label>
                <div className="flex space-x-3">
                  <button 
                    onClick={handlePlayPause}
                    title={isPlaying ? "Pause Stream" : "Start Playback"}
                    className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                      isPlaying 
                        ? "border-[#111111] bg-[#111111] text-white shadow-md hover:bg-neutral-800" 
                        : "border-[#CCCCCC] bg-[#F5F5F5] text-[#444444] shadow-sm hover:bg-[#EAEAEA]"
                    }`}
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                  </button>

                  <button 
                    onClick={handleSkipForward}
                    title="Transition / Ask DJ Speak"
                    className="w-12 h-12 rounded-full border-2 border-[#CCCCCC] bg-[#F5F5F5] text-[#444444] shadow-sm hover:bg-[#EAEAEA] flex items-center justify-center transition-all cursor-pointer active:scale-95"
                  >
                    <SkipForward className="w-4 h-4 text-[#FF5F00]" />
                  </button>
                </div>
              </div>

              {/* Preset buttons */}
              <div className="space-y-4">
                <label className="text-[10px] uppercase font-bold text-[#999999] tracking-widest block font-mono">
                  FM Presets
                </label>
                <div className="grid grid-cols-2 gap-2 max-w-[160px]">
                  {STATIONS.map((st, idx) => (
                    <button
                      key={st.frequency}
                      onClick={() => tuneToStation(idx)}
                      className={`h-8 text-[11px] font-bold border rounded-sm transition-colors cursor-pointer ${
                        activeStationIdx === idx
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-[#CCCCCC] bg-[#F5F5F5] text-[#444444] hover:bg-[#DDD]"
                      }`}
                    >
                      P{idx + 1}: {st.frequency}
                    </button>
                  ))}
                </div>
              </div>

              {/* Slide toggles (Audio Mode switches) */}
              <div className="space-y-4">
                <label className="text-[10px] uppercase font-bold text-[#999999] tracking-widest block font-mono">
                  Audio Mode
                </label>
                <div className="flex items-center space-x-6">
                  {/* Stereo slide switch */}
                  <div
                    className="flex flex-col items-center cursor-pointer"
                    onClick={() => playStaticNoise(0.08, 0.1)}
                    title="Click to toggle static filter"
                  >
                    <div className="w-6 h-12 bg-[#D1D1D1] rounded-full p-1 relative shadow-inner">
                      <div className="w-4 h-4 bg-white rounded-full shadow-md transition-all duration-300 translate-y-6"></div>
                    </div>
                    <span className="text-[9px] mt-2 font-bold text-[#777777] font-sans">STEREO</span>
                  </div>

                  {/* Mute slide switch */}
                  <div
                    className="flex flex-col items-center cursor-pointer"
                    onClick={handleMuteBtn}
                    title="Toggle audio mute state"
                  >
                    <div className={`w-6 h-12 bg-[#D1D1D1] rounded-full p-1 relative shadow-inner transition-colors duration-300 ${isMuted ? "bg-[#FF5F00]/30" : ""}`}>
                      <div className={`w-4 h-4 bg-white rounded-full shadow-md transition-all duration-300 ${isMuted ? "translate-y-6" : "translate-y-0"}`}></div>
                    </div>
                    <span className="text-[9px] mt-2 font-bold text-[#777777] font-sans">MUTE</span>
                  </div>
                </div>
              </div>

              {/* DJ Voice Selector */}
              <div className="space-y-4">
                <label className="text-[10px] uppercase font-bold text-[#999999] tracking-widest block font-mono">
                  DJ Voice
                </label>
                <div className="relative">
                  <select
                    value={djVoice}
                    onChange={(e) => {
                      setDjVoice(e.target.value);
                      playStaticNoise(0.08, 0.1);
                    }}
                    className="w-full bg-white border border-[#CCCCCC] rounded-sm text-[11px] py-2 px-2.5 text-[#222222] font-mono focus:ring-1 focus:ring-[#FF5F00] focus:border-[#FF5F00] outline-none cursor-pointer appearance-none"
                  >
                    {DJ_VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label} — {v.desc}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                    <ChevronRight className="w-3 h-3 text-[#999999] rotate-90" />
                  </div>
                </div>
                <p className="text-[8px] font-mono text-[#AAAAAA] leading-tight">
                  {DJ_VOICES.find((v) => v.id === djVoice)?.desc}
                </p>
              </div>

              {/* Master volume rotary dial knob */}
              <div className="space-y-4 flex flex-col items-end">
                <label className="text-[10px] uppercase font-bold text-[#999999] tracking-widest block font-mono">
                  Master Volume
                </label>
                <div className="flex flex-col items-center mr-1">
                  <div 
                    className="w-16 h-16 rounded-full border-4 border-[#CCCCCC] bg-[#F3F3F3] flex items-center justify-center relative shadow-sm cursor-pointer select-none"
                    onClick={() => {
                      setVolume((prev) => (prev >= 1 ? 0 : parseFloat((prev + 0.1).toFixed(1))));
                    }}
                    title="Click to click knob or use slider below"
                  >
                    <div 
                      className="absolute w-1 bg-[#444444] rounded-full"
                      style={{ 
                        transform: `rotate(${-135 + volume * 270}deg)`,
                        transformOrigin: '50% 100%',
                        height: '18px',
                        width: '2px',
                        top: '4px',
                        left: 'calc(50% - 1px)',
                      }}
                    />
                    <div className="text-[9px] font-bold text-[#888888] tabular-nums mt-4">
                      {Math.round(volume * 100)}%
                    </div>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="w-16 h-1 mt-2.5 cursor-pointer accent-[#FF5F00]"
                  />
                </div>
              </div>

            </div>

            {/* MECHANICAL TUNING FREQUENCY DIAL SLIDER */}
            <div className="bg-[#EAEAEA] p-4 rounded-sm border border-[#DCDCDC] ">
              <div className="flex justify-between items-center mb-2">
                <label className="text-[10px] font-mono text-[#666666] font-bold uppercase tracking-wider flex items-center gap-1">
                  <Sliders className="w-3 h-3 text-[#FF5F00]" /> Tuning frequency selector
                </label>
                <span className="text-[10px] font-mono text-[#888888] font-bold uppercase">85.0 - 110.0 MHz</span>
              </div>

              {/* Slider Input track */}
              <div className="relative mt-2">
                <input
                  type="range"
                  min="85.0"
                  max="110.0"
                  step="0.1"
                  value={tuningFrequency}
                  onChange={handleSliderTuningChange}
                  className="w-full h-1 bg-[#CCCCCC] rounded-lg appearance-none cursor-pointer accent-[#FF5F00]"
                />
                
                {/* Frequency graduated ruler markers */}
                <div className="flex justify-between text-[8px] font-mono text-[#777777] font-bold mt-2 px-1 select-none">
                  <span>85.0</span>
                  <span>|</span>
                  <span>90.0</span>
                  <span>|</span>
                  <span>95.0</span>
                  <span>|</span>
                  <span>100.0</span>
                  <span>|</span>
                  <span>105.0</span>
                  <span>|</span>
                  <span>110.0</span>
                </div>
              </div>
            </div>

            {/* DYNAMIC AUDIO WAVEFORM MODULE */}
            <div className="w-full">
              <Visualizer 
                isPlaying={isPlaying} 
                isDJOnAir={isDJOnAir} 
                accentColor={activeStation.accentClass} 
              />
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: LISTENER FEED & CALL BOX (BENTO INTERACTIVITY PANEL) */}
        <div id="listener-collaboration-suite" className="lg:col-span-5 flex flex-col gap-6">
          
          <div className="bg-[#F3F3F3] border border-[#CCCCCC] rounded-md shadow-md p-5 flex flex-col h-[670px] overflow-hidden justify-between relative text-[#222222]">

            {/* TAB INTERFACE */}
            <div className="flex border border-[#CCCCCC] mb-4 p-0.5 bg-[#E2E2E2] rounded-sm">
              <button
                onClick={() => setActiveTab("chat")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-sm text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "chat"
                    ? "bg-white border border-[#CCCCCC] text-[#111111] shadow-sm"
                    : "text-[#666666] hover:text-[#111111]"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                AUDIENCE CHATROOM
              </button>

              <button
                onClick={() => setActiveTab("call")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-sm text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "call"
                    ? "bg-[#FF5F00] text-white shadow-sm"
                    : "text-[#666666] hover:text-[#FF5F00]"
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                voicemail codes
              </button>
            </div>

            {/* TAB CONTENT: GLOBAL FEED CHAT */}
            {activeTab === "chat" && (
              <div id="aud-feed" className="flex flex-col justify-between flex-1 overflow-hidden">
                <div 
                  id="chat-messages-scroll"
                  className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1 scrollbar-thin scrollbar-thumb-[#CCCCCC]"
                >
                  {chatFeed.map((msg) => {
                    const isSystem = msg.sender.includes("SYSTEM") || msg.sender.includes("NOTICE");
                    const isClaudio = msg.sender.includes("DJ");
                    
                    let bgBubble = "bg-white border border-[#E0E0E0] text-[#222222]";
                    let senderColor = "text-[#666666]";
                    
                    if (isSystem) {
                      bgBubble = "bg-[#FFF8F2] border border-[#FFD9C0] text-[#555555]";
                      senderColor = "text-[#FF5F00] font-bold";
                    } else if (isClaudio) {
                      bgBubble = "bg-white border-l-4 border-l-[#FF5F00] border-[#E0E0E0] text-[#222222]";
                      senderColor = "text-[#FF5F00] font-bold";
                    }

                    return (
                      <div 
                        key={msg.id} 
                        className={`flex gap-3 text-xs leading-relaxed max-w-[95%] p-3 rounded-sm ${bgBubble}`}
                      >
                        {/* Avatar */}
                        <div className="w-6 h-6 rounded-sm bg-[#EAEAEA] flex items-center justify-center text-[10px] font-mono text-[#555555] flex-shrink-0 border border-[#CCCCCC]">
                          {isClaudio ? "🎤" : isSystem ? "📞" : msg.sender[0].toUpperCase()}
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className={`font-mono text-[10px] ${senderColor}`}>
                              {msg.sender}
                            </span>
                            <span className="text-[9px] font-mono text-[#999999]">{msg.timestamp}</span>
                          </div>
                          <p className="font-sans text-neutral-800 font-normal">{msg.text}</p>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={chatBottomRef} />
                </div>

                {/* Listeners typing indicator */}
                {isGeneratingChat && (
                  <div className="flex items-center gap-2 text-[10px] font-mono text-[#999999] px-1 py-1">
                    <ChatroomTyping />
                    <span>Listeners typing...</span>
                  </div>
                )}

                {/* Send general chat input form */}
                <form id="chat-input-row" onSubmit={handleSendChat} className="flex gap-2 border-t border-[#CCCCCC] pt-3">
                  <input
                    type="text"
                    placeholder="Nickname..."
                    value={userNickname}
                    onChange={(e) => setUserNickname(e.target.value)}
                    maxLength={16}
                    className="w-1/4 min-w-[70px] bg-white border border-[#CCCCCC] rounded-sm text-xs p-2 focus:ring-1 focus:ring-[#FF5F00] focus:border-[#FF5F00] outline-none text-[#222222] font-mono"
                  />
                  <input
                    type="text"
                    placeholder="Compose a witty comment..."
                    value={userMsgInput}
                    onChange={(e) => setUserMsgInput(e.target.value)}
                    maxLength={100}
                    className="flex-1 bg-white border border-[#CCCCCC] rounded-sm text-xs p-2 focus:ring-1 focus:ring-[#FF5F00] focus:border-[#FF5F00] outline-none text-[#222222] font-sans"
                  />
                  <button
                    type="submit"
                    className="bg-[#111111] hover:bg-[#222222] text-white p-2.5 rounded-sm transition-all shadow-sm cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}

            {/* TAB CONTENT: SEND AIR INDOOR CODES / VOICEMAIL */}
            {activeTab === "call" && (
              <div id="voicemail-pad" className="flex-1 flex flex-col justify-between overflow-hidden">
                <div className="space-y-4 overflow-y-auto pr-1">
                  <div className="bg-white p-4 border border-[#CCCCCC] rounded-sm">
                    <h3 className="text-xs font-bold text-[#FF5F00] font-sans flex items-center gap-1.5 uppercase tracking-wide">
                      <Mic className="w-4 h-4 text-[#FF5F00]" />
                      Direct AI Radio Broadcast Codes
                    </h3>
                    <p className="text-[#555555] text-xs mt-1.5 leading-relaxed">
                      Write a direct request. Your transcript is dispatched dynamically straight onto Claudio’s desk. Submitting immediately breaks the music track, triggers an on-air sound cue, and forces DJ Claudio to address you by name!
                    </p>
                  </div>

                  {/* Smart Playlist Generation Card */}
                  <div className="bg-[#FFF8F2] p-4 border border-[#FFD9C0] rounded-sm">
                    <h3 className="text-xs font-bold text-[#FF5F00] font-sans flex items-center gap-1.5 uppercase tracking-wide">
                      <Sparkles className="w-4 h-4 text-[#FF5F00]" />
                      AI Smart Playlist
                    </h3>
                    <p className="text-[#555555] text-xs mt-1.5 leading-relaxed">
                      Tell DJ Claudio what mood you’re in, and he’ll craft a personalized playlist just for you — using real music from Netease Cloud Music & YouTube. Instantly plays when ready!
                    </p>
                  </div>

                  <div className="bg-[#EAEAEA] p-3 rounded-sm border border-[#CCCCCC] font-mono text-[9px] text-[#666666] text-center uppercase tracking-wider">
                    ⚡ POWERED BY MOONSHOT + NETEASE CLOUD MUSIC
                  </div>

                  {/* Voicemail Playlist Result */}
                  {showVoicemailResult && voicemailPlaylist.length > 0 && (
                    <div className="bg-white border border-[#CCCCCC] rounded-sm overflow-hidden">
                      <div className="bg-[#FF5F00] px-4 py-2.5 flex items-center justify-between">
                        <h3 className="text-xs font-bold text-white font-sans uppercase tracking-wide flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          {voicemailPlaylistName}
                        </h3>
                        <button
                          onClick={() => setShowVoicemailResult(false)}
                          className="text-white/70 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {voicemailDjReply && (
                        <div className="px-4 py-2.5 border-b border-[#EAEAEA] bg-[#FFF8F2]">
                          <p className="text-xs text-[#555555] leading-relaxed">
                            🎤 <span className="text-[#FF5F00] font-bold">DJ Claudio:</span> {voicemailDjReply}
                          </p>
                        </div>
                      )}
                      <div className="divide-y divide-[#EAEAEA]">
                        {voicemailPlaylist.map((p: any, idx: number) => (
                          <div
                            key={idx}
                            className={`px-4 py-2 flex items-center gap-3 ${
                              p.available ? "bg-white" : "bg-[#F5F5F5] opacity-60"
                            }`}
                          >
                            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0 ${
                              p.available
                                ? "bg-[#FF5F00] text-white"
                                : "bg-[#CCCCCC] text-[#888888]"
                            }`}>
                              {idx + 1}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-[#222222] truncate">
                                {p.title}
                              </p>
                              <p className="text-[10px] text-[#888888] truncate">
                                {p.artist}
                              </p>
                            </div>
                            {p.available ? (
                              <span className="text-[9px] font-mono text-[#22C55E] font-bold">✓</span>
                            ) : (
                              <span className="text-[9px] font-mono text-[#CC0000]">✗</span>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="px-4 py-2 bg-[#F9F9F9] border-t border-[#EAEAEA]">
                        <p className="text-[9px] font-mono text-[#999999]">
                          {voicemailPlaylist.filter((p: any) => p.available).length}/{voicemailPlaylist.length} tracks available
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <form id="call-input-form" onSubmit={handleSubmitVoicemail} className="space-y-3.5 border-t border-[#CCCCCC] pt-4 mt-4">
                  <div>
                    <label className="block text-[10px] font-mono text-[#666666] uppercase tracking-widest mb-1.5 font-bold">
                      1. Broadcast Nickname
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Mengxuan, CyberRider"
                      value={userNickname}
                      onChange={(e) => setUserNickname(e.target.value)}
                      maxLength={16}
                      required
                      className="w-full bg-white border border-[#CCCCCC] rounded-sm text-xs p-2.5 focus:ring-1 focus:ring-[#FF5F00] focus:border-[#FF5F00] outline-none text-[#222222] font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-[#666666] uppercase tracking-widest mb-1.5 font-bold">
                      2. On-Air Voicemail Message
                    </label>
                    <textarea
                      placeholder="e.g. Can you play some cozy jazz, I am drinking warm tea today... OR I love retro synthwave!"
                      value={voicemailBox}
                      onChange={(e) => setVoicemailBox(e.target.value)}
                      maxLength={150}
                      required
                      rows={3}
                      className="w-full bg-white border border-[#CCCCCC] rounded-sm text-xs p-2.5 focus:ring-1 focus:ring-[#FF5F00] focus:border-[#FF5F00] outline-none text-[#222222] font-sans resize-none"
                    />
                  </div>

                  {/* Dual Action Buttons */}
                  <div className="space-y-2">
                    <button
                      type="submit"
                      className="w-full bg-[#111111] hover:bg-neutral-800 text-white font-mono font-bold py-2.5 rounded-sm text-xs shadow-sm transition-all uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Flame className="w-4 h-4 text-[#FF5F00]" />
                      BROADCAST LIVE OVER AIR
                    </button>

                    <button
                      type="button"
                      disabled={isGeneratingPlaylist || !voicemailBox.trim()}
                      onClick={handleGeneratePlaylist}
                      className={`w-full font-mono font-bold py-2.5 rounded-sm text-xs shadow-sm transition-all uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer ${
                        isGeneratingPlaylist || !voicemailBox.trim()
                          ? "bg-[#CCCCCC] text-[#888888] cursor-not-allowed"
                          : "bg-[#FF5F00] hover:bg-[#E05500] text-white"
                      }`}
                    >
                      {isGeneratingPlaylist ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          DJ IS CURATING...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          GENERATE SMART PLAYLIST
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* FOOTER IN BRAUN STYLE */}
      <footer className="max-w-7xl mx-auto w-full px-6 mt-16 pt-6 border-t border-[#CCC] flex justify-between items-center text-[10px] font-bold text-[#888888] tracking-[0.2em] uppercase relative z-10 font-mono">
        <span>Braun Design Inspired Layout</span>
        <div className="flex space-x-6">
          <span>High Fidelity</span>
          <span>Integrated Components</span>
        </div>
      </footer>

      {/* WHAT IS THIS DIALOG / INFO SHELL */}
      {isAboutOpen && (
        <div id="about-shade" className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-[#F9F9F9] border border-[#CCCCCC] rounded-sm max-w-lg w-full p-6 shadow-2xl relative text-[#222222]">
            <button
              onClick={() => setIsAboutOpen(false)}
              className="absolute top-4 right-4 text-[#888888] hover:text-[#111111] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2 mb-3">
              <Radio className="w-5 h-5 text-[#FF5F00]" />
              What is Phantom FM?
            </h2>
            
            <div className="space-y-4 text-xs text-[#444444] leading-relaxed font-sans">
              <p>
                <strong>Phantom FM</strong> is an immersive AI private radio station replica where the AI DJ acts as a real professional broadcaster: tuning, choosing songs, chatting on transition tracks, and accommodating direct listener voice requests.
              </p>
              
              <p className="border-l-2 border-[#FF5F00] pl-3 italic text-[#666666]">
                "An AI private radio station that acts like a real DJ: choosing songs, speaking on air, taking listener calls, bridging tracks, and keeping the music going."
              </p>

              <div>
                <h4 className="font-bold text-[#111111] font-mono uppercase tracking-wide text-[10px] mb-1">
                  Interactive Features to Explore:
                </h4>
                <ul className="list-disc pl-5 space-y-1 text-[#666666]">
                  <li><strong>FM Tuning Scales</strong>: Drag or swipe the analog frequency dial at the center. Each frequency maps to a different mood, voice, and playlist theme with an elegant sweeping physical cursor.</li>
                  <li><strong>Voice Squelch Static</strong>: Web Audio API generates continuous white noise filtering effect dynamically when skipping songs or changing stations.</li>
                  <li><strong>Submit Voicemail Message</strong>: Send a voicemail or song request. Music auto-ducks, the studio red ON AIR sign activates, and DJ Claudio reads and addresses your question on-air!</li>
                </ul>
              </div>

              <div className="bg-[#EAEAEA] p-3 rounded-sm border border-[#CCCCCC] text-[10px] font-mono text-[#666666]">
                Built with React, Vite-Express middleware, Tailwind CSS, Google Gemini 3.5 LLMs, and client-side Speech Synthesis integrations.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

