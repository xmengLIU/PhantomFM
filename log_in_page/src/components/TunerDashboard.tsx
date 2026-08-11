import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Radio, MessageSquare, Key, Send, Flame, Sparkles, HelpCircle, ArrowLeft, RefreshCw, Disc3 } from 'lucide-react';
import { Station, LoginState } from '../types';
import StationDial from './StationDial';
import CassetteTape from './CassetteTape';

interface TunerDashboardProps {
  loginState: LoginState;
  onBackToLogin: () => void;
  stations: Station[];
}

export default function TunerDashboard({ loginState, onBackToLogin, stations }: TunerDashboardProps) {
  const [currentStation, setCurrentStation] = useState<Station>(stations[0]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [djTranscript, setDjTranscript] = useState('');
  const [rightActiveTab, setRightActiveTab] = useState<'chat' | 'codes'>('chat');
  
  // Chat Room state
  const [chatLogs, setChatLogs] = useState([
    { id: 1, sender: 'Mengxuan', text: 'Claudio, can you play Fly Me to the Moon please? Happy Monday!', time: '09:41' },
    { id: 2, sender: 'CyberRider', text: 'This Lo-Fi stream is pure gold today. Thank you Phantom FM!', time: '09:42' },
    { id: 3, sender: 'JazzLover', text: 'Sipping some coffee at the cafe, 88.1 is the perfect match.', time: '09:44' },
  ]);
  const [newChatText, setNewChatText] = useState('');
  
  // Voice Request Console (Direct AI Broadcast)
  const getLoggedInUser = () => {
    if (loginState.netease.loggedIn) return loginState.netease.nickname;
    if (loginState.qq.loggedIn) return loginState.qq.nickname;
    return 'Mengxuan'; // Fallback preset as requested by images
  };
  
  const [nickname, setNickname] = useState(getLoggedInUser());
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [isSendingBroadcast, setIsSendingBroadcast] = useState(false);

  // AI Smart Playlist State
  const [smartPlaylistPrompt, setSmartPlaylistPrompt] = useState('');
  const [isGeneratingPlaylist, setIsGeneratingPlaylist] = useState(false);
  const [generatedPlaylist, setGeneratedPlaylist] = useState<Array<{ track: string; artist: string }>>([]);

  // Typewriter effect helper for the AI DJ transcript
  const triggerDjIntroduction = (station: Station, customText?: string) => {
    const textToType = customText || station.djIntro;
    let i = 0;
    setDjTranscript('');
    
    // Quick typing simulation
    const timer = setInterval(() => {
      setDjTranscript((prev) => prev + textToType.charAt(i));
      i++;
      if (i >= textToType.length) {
        clearInterval(timer);
      }
    }, 15);
    
    return () => clearInterval(timer);
  };

  // Sync nickname field when login changes
  useEffect(() => {
    setNickname(getLoggedInUser());
  }, [loginState]);

  // Trigger DJ speech when tuning stations
  useEffect(() => {
    triggerDjIntroduction(currentStation);
  }, [currentStation]);

  const handleStationSelect = (station: Station) => {
    setCurrentStation(station);
    setIsPlaying(true);
  };

  // Chat message submit
  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChatText.trim()) return;
    
    const timeNow = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    const newMsg = {
      id: Date.now(),
      sender: getLoggedInUser(),
      text: newChatText,
      time: timeNow
    };
    
    setChatLogs((prev) => [...prev, newMsg]);
    setNewChatText('');
    
    // 30% chance DJ Claudio replies in the transcript to regular chats
    if (Math.random() > 0.6) {
      setTimeout(() => {
        const claudioSpeech = `DJ Claudio: "刚刚看到聊天室里 ${getLoggedInUser()} 说：'${newChatText}'。感谢你的收听，这里是 Phantom FM！"`;
        triggerDjIntroduction(currentStation, claudioSpeech);
      }, 1500);
    }
  };

  // Dispatch direct broadcast request to Claudio
  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMsg.trim()) return;

    setIsSendingBroadcast(true);
    
    // Simulate radio sound cue and Claudio speaking
    setTimeout(() => {
      setIsSendingBroadcast(false);
      
      const timeNow = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      // Add message to chat log too
      setChatLogs((prev) => [...prev, {
        id: Date.now(),
        sender: nickname,
        text: `📢 [BROADCAST REQUEST] ${broadcastMsg}`,
        time: timeNow
      }]);

      // Claudio interrupts!
      const interruptTranscript = `[LIVE BROADCAST INTERRUPT - SOUND CUE TRIGGERED ⚡] \n\nDJ Claudio: "Hold on listeners, I've got an urgent on-air request directly dispatched to my desk from ${nickname}! They write: '${broadcastMsg}'. Alright ${nickname}, I hear you loud and clear. Let me adjust the tuner dials and play a special record for you right now..."`;
      
      triggerDjIntroduction(currentStation, interruptTranscript);
      setBroadcastMsg('');
    }, 1500);
  };

  // AI smart playlist generation
  const handleGenerateSmartPlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!smartPlaylistPrompt.trim()) return;

    setIsGeneratingPlaylist(true);
    setGeneratedPlaylist([]);

    setTimeout(() => {
      setIsGeneratingPlaylist(false);
      // Custom mocked playlist based on their input keywords
      const promptLower = smartPlaylistPrompt.toLowerCase();
      let playlist = [
        { track: 'Summer Afternoons', artist: 'Jazz Beats Collective' },
        { track: 'Raindrops on Retro Vinyl', artist: 'Lofi Cafe Project' },
        { track: 'Coffee & Cigarettes', artist: 'Bossa Nova Chill' }
      ];

      if (promptLower.includes('synth') || promptLower.includes('cyber') || promptLower.includes('code')) {
        playlist = [
          { track: 'Algorithm Beats', artist: 'Zero One Project' },
          { track: 'Neon Skyline Drive', artist: 'Vector Grid' },
          { track: 'Silicon Valley Dream', artist: '1984 Electronics' }
        ];
      } else if (promptLower.includes('sad') || promptLower.includes('rain')) {
        playlist = [
          { track: 'Tears in the Rain', artist: 'Claudio Solo Piano' },
          { track: 'Whispers of Yesterday', artist: 'Sorrow Acoustics' },
          { track: 'Midnight Tears', artist: 'Blue Lounge Trio' }
        ];
      } else if (promptLower.includes('energy') || promptLower.includes('dance') || promptLower.includes('pop')) {
        playlist = [
          { track: 'Tokyo Night Cruise', artist: 'Neon Harajuku' },
          { track: 'Pacific High-Speed', artist: 'City Pop Deluxe' },
          { track: 'Shibuya Sunset', artist: 'Yamamoto Band' }
        ];
      }

      setGeneratedPlaylist(playlist);
    }, 2000);
  };

  const handlePlayGeneratedTrack = (track: { track: string; artist: string }) => {
    setCurrentStation((prev) => ({
      ...prev,
      currentTrack: track.track,
      currentArtist: track.artist,
      djIntro: `DJ Claudio: "Now spooling up that custom playlist recommendation for you: '${track.track}' by ${track.artist}. Pure audiophile pleasure."`
    }));
    setIsPlaying(true);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F0] flex flex-col justify-between p-4 md:p-8 font-sans relative overflow-hidden">
      
      {/* Background patterns */}
      <div className="absolute top-0 left-0 w-full h-full opacity-35 pointer-events-none editorial-glow-radial" />
      <div className="absolute inset-0 editorial-grid opacity-30 pointer-events-none" />

      {/* 1. Dashboard Header */}
      <header className="w-full max-w-7xl mx-auto border-b border-[rgba(255,255,255,0.08)] pb-4 flex flex-col md:flex-row items-center justify-between gap-4 z-10 relative">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToLogin}
            className="p-2.5 bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded hover:bg-[#1c1c1c] text-stone-400 hover:text-[#FF4D00] transition-colors cursor-pointer"
            id="btn-back-to-login"
            title="Return to login page"
          >
            <ArrowLeft size={16} />
          </button>
          
          <div>
            <span className="font-serif text-[10px] uppercase tracking-[0.25em] text-stone-500 font-bold block mb-0.5">
              Phantom Audio Systems
            </span>
            <div className="flex items-baseline gap-2">
              <h1 className="font-sans text-xl font-black text-[#F5F5F0] tracking-tight uppercase">
                FM Stereo Tuner <span className="text-[#FF4D00]">Model FM-801</span>
              </h1>
            </div>
          </div>
        </div>

        {/* Status Indicators & User Details */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {/* User Logged In Info Card */}
          <div className="px-3.5 py-1.5 bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded text-xs font-mono font-medium flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#FF4D00] shadow-[0_0_6px_#FF4D00]" />
            <span className="text-stone-300">
              Active Channel: <strong className="text-[#FF4D00]">{nickname}</strong>
            </span>
          </div>

          <div className="flex items-center gap-4 px-4 py-2 bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded text-xs font-mono font-bold">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#FF4D00] shadow-[0_0_6px_#FF4D00]"></span>
              <span className="text-stone-400 uppercase text-[9px] tracking-wider">POWER</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)] animate-pulse"></span>
              <span className="text-stone-400 uppercase text-[9px] tracking-wider">ON-AIR</span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Main Two-Column Layout */}
      <main className="flex-1 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 my-6 z-10 relative">
        
        {/* ================= LEFT COLUMN: TUNER & CASSETTE (Lg: 7 cols) ================= */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* A. Interactive Analog Dial Tuner */}
          <StationDial 
            stations={stations} 
            currentStation={currentStation} 
            onStationSelect={handleStationSelect} 
          />

          {/* B. Live Telemetry Monologues */}
          <div className="bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded p-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-2 mb-3">
              <span className="font-mono text-[9px] uppercase tracking-wider text-stone-400 font-bold flex items-center gap-1.5">
                <Radio size={12} className="text-[#FF4D00] animate-pulse" />
                Live Telemetry Monologues: On-Air Transcript
              </span>
              <span className="font-mono text-[9px] text-stone-500">
                AI AUDIO STREAM SECURE
              </span>
            </div>

            <div className="bg-[#0A0A0A] text-[#F5F5F0] rounded p-4 font-mono text-xs h-36 overflow-y-auto leading-relaxed shadow-inner border border-[rgba(255,255,255,0.05)] custom-scrollbar">
              <div className="text-[#FF4D00] text-[10px] uppercase font-bold border-b border-[rgba(255,255,255,0.05)] pb-1 mb-2 tracking-wider flex justify-between">
                <span>🎤 DJ CLAUDIO MIC ON-AIR</span>
                <span className="animate-pulse">● BROADCASTING</span>
              </div>
              <p className="whitespace-pre-line text-stone-300">
                {djTranscript}
                <span className="animate-pulse font-black text-[#FF4D00]"> _</span>
              </p>
            </div>
          </div>

          {/* C. Interactive Cassette Tape Component */}
          <CassetteTape 
            isPlaying={isPlaying}
            onPlayToggle={() => setIsPlaying(!isPlaying)}
            onStop={() => setIsPlaying(false)}
            trackName={currentStation.currentTrack}
            artistName={currentStation.currentArtist}
          />
        </div>

        {/* ================= RIGHT COLUMN: CHAT, BROADCAST & SMART PLAYLIST (Lg: 5 cols) ================= */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* A. Chatroom & Voicemail code tabbed panel */}
          <div className="bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded shadow-sm overflow-hidden flex flex-col h-72">
            {/* Tab selection */}
            <div className="flex border-b border-[rgba(255,255,255,0.08)] bg-[#0A0A0A] text-xs font-mono font-bold">
              <button
                onClick={() => setRightActiveTab('chat')}
                className={`flex-1 py-3.5 px-4 flex items-center justify-center gap-1.5 uppercase transition-all cursor-pointer ${
                  rightActiveTab === 'chat' 
                    ? 'bg-[#111111] border-t border-[#FF4D00] text-[#F5F5F0]' 
                    : 'text-stone-500 hover:text-stone-300'
                }`}
                id="btn-tab-chat"
              >
                <MessageSquare size={13} />
                Audience Chatroom
              </button>
              <button
                onClick={() => setRightActiveTab('codes')}
                className={`flex-1 py-3.5 px-4 flex items-center justify-center gap-1.5 uppercase transition-all cursor-pointer ${
                  rightActiveTab === 'codes' 
                    ? 'bg-[#111111] border-t border-[#FF4D00] text-[#F5F5F0]' 
                    : 'text-stone-500 hover:text-stone-300'
                }`}
                id="btn-tab-codes"
              >
                <Key size={13} />
                Voicemail Codes
              </button>
            </div>

            {/* Tab content */}
            <div className="flex-1 p-4 overflow-y-auto bg-[#111111] custom-scrollbar">
              {rightActiveTab === 'chat' ? (
                <div className="flex flex-col h-full justify-between gap-3">
                  {/* Messages container */}
                  <div className="space-y-2.5 overflow-y-auto max-h-[145px] pr-1 flex-1 custom-scrollbar">
                    {chatLogs.map((log) => (
                      <div key={log.id} className="text-xs bg-[#161616] p-2.5 rounded border border-[rgba(255,255,255,0.04)]">
                        <div className="flex justify-between items-baseline mb-1">
                          <strong className="text-[#F5F5F0] font-sans font-bold text-[11px] uppercase tracking-wide">
                            {log.sender}
                          </strong>
                          <span className="font-mono text-[9px] text-stone-500">{log.time}</span>
                        </div>
                        <p className="text-stone-400 font-sans text-[11px] leading-tight">{log.text}</p>
                      </div>
                    ))}
                  </div>

                  {/* Input form */}
                  <form onSubmit={handleSendChat} className="flex gap-2 border-t border-[rgba(255,255,255,0.05)] pt-3">
                    <input
                      type="text"
                      placeholder="发送弹幕跟听众互动吧..."
                      value={newChatText}
                      onChange={(e) => setNewChatText(e.target.value)}
                      className="flex-1 bg-[#0A0A0A] border border-[rgba(255,255,255,0.08)] rounded px-3 py-1.5 text-xs focus:outline-none focus:border-[#FF4D00]/50 text-[#F5F5F0]"
                    />
                    <button
                      type="submit"
                      className="px-4 bg-[#FF4D00] hover:bg-[#F5F5F0] hover:text-[#0A0A0A] text-[#0A0A0A] rounded text-xs font-bold flex items-center gap-1 transition-all cursor-pointer font-mono uppercase tracking-wider"
                    >
                      <Send size={11} />
                      Send
                    </button>
                  </form>
                </div>
              ) : (
                <div className="space-y-3 font-mono text-[11px] text-stone-400">
                  <p className="text-[10px] text-stone-500 mb-2">
                    Enter these direct dial combinations inside the voicemail receiver box below to request special sounds or audio transitions!
                  </p>
                  
                  <div className="flex justify-between items-center p-2 bg-[#161616] rounded border border-[rgba(255,255,255,0.04)]">
                    <div>
                      <strong className="text-[#F5F5F0]">#COZY99</strong>
                      <span className="block text-[9px] text-stone-500">Trigger Cozy fireplace atmosphere audio overlay</span>
                    </div>
                    <span className="bg-[#FF4D00]/10 text-[#FF4D00] px-1.5 py-0.5 rounded text-[8px] font-bold font-sans">ACTIVE</span>
                  </div>

                  <div className="flex justify-between items-center p-2 bg-[#161616] rounded border border-[rgba(255,255,255,0.04)]">
                    <div>
                      <strong className="text-[#F5F5F0]">#SUNSET_LOFI</strong>
                      <span className="block text-[9px] text-stone-500">Unlock VIP cassette deck tape hiss effect</span>
                    </div>
                    <span className="bg-[#FF4D00]/10 text-[#FF4D00] px-1.5 py-0.5 rounded text-[8px] font-bold font-sans">ACTIVE</span>
                  </div>

                  <div className="flex justify-between items-center p-2 bg-[#161616] rounded border border-[rgba(255,255,255,0.04)]">
                    <div>
                      <strong className="text-[#F5F5F0]">#TOKYO_80</strong>
                      <span className="block text-[9px] text-stone-500">Trigger vintage radio vinyl pop and crackle noise</span>
                    </div>
                    <span className="bg-[#FF4D00]/10 text-[#FF4D00] px-1.5 py-0.5 rounded text-[8px] font-bold font-sans">ACTIVE</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* B. Direct AI Radio Broadcast Codes */}
          <div className="bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded p-4 shadow-sm">
            <div className="border-b border-[rgba(255,255,255,0.08)] pb-2 mb-3">
              <span className="font-mono text-[9px] uppercase tracking-wider text-[#FF4D00] font-bold flex items-center gap-1">
                <Flame size={12} />
                Direct AI Radio Broadcast Codes
              </span>
            </div>
            
            <p className="text-[11px] text-stone-400 leading-tight mb-4">
              Write a direct request. Your transcript is dispatched dynamically straight onto Claudio's desk. Submitting immediately breaks the music track, triggers an on-air sound cue, and forces DJ Claudio to address you by name!
            </p>

            <form onSubmit={handleSendBroadcast} className="space-y-3 font-sans">
              <div className="grid grid-cols-3 gap-2 items-center">
                <label className="col-span-1 font-mono text-[10px] text-stone-500 uppercase">
                  Broadcast Nickname:
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mengxuan"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="col-span-2 bg-[#0A0A0A] border border-[rgba(255,255,255,0.08)] rounded px-2.5 py-1.5 text-xs font-mono font-bold text-[#F5F5F0] focus:outline-none focus:border-[#FF4D00]/50"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-mono text-[10px] text-stone-500 uppercase flex justify-between">
                  <span>On-Air Voicemail Message:</span>
                  <button 
                    type="button" 
                    onClick={() => setBroadcastMsg('Can you play some cozy jazz, I am drinking warm tea today... OR I love retro synthwave!')}
                    className="text-[#FF4D00] hover:underline text-[9px] font-bold cursor-pointer"
                  >
                    ⚡ QUICK PROMPTS
                  </button>
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. Can you play some cozy jazz, I am drinking warm tea today..."
                  value={broadcastMsg}
                  onChange={(e) => setBroadcastMsg(e.target.value)}
                  className="bg-[#0A0A0A] border border-[rgba(255,255,255,0.08)] rounded p-2.5 text-xs text-[#F5F5F0] focus:outline-none focus:border-[#FF4D00]/50 resize-none font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={isSendingBroadcast}
                className="w-full py-2.5 bg-[#FF4D00] hover:bg-[#F5F5F0] hover:text-[#0A0A0A] disabled:bg-[#FF4D00]/60 text-[#0A0A0A] rounded font-sans text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer uppercase tracking-wider font-mono"
                id="btn-send-broadcast"
              >
                {isSendingBroadcast ? (
                  <>
                    <RefreshCw className="animate-spin" size={13} />
                    TRANSMITTING WAVEFORMS...
                  </>
                ) : (
                  <>
                    <Radio size={14} />
                    DISPATCH TO DJ CLAUDIO [ON-AIR]
                  </>
                )}
              </button>
            </form>
          </div>

          {/* C. AI Smart Playlist */}
          <div className="bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded p-4 shadow-sm">
            <div className="border-b border-[rgba(255,255,255,0.08)] pb-2 mb-3">
              <span className="font-mono text-[9px] uppercase tracking-wider text-stone-400 font-bold flex items-center gap-1">
                <Sparkles size={12} className="text-[#FF4D00]" />
                AI Smart Playlist
              </span>
            </div>

            <p className="text-[11px] text-stone-400 leading-tight mb-3">
              Tell DJ Claudio what mood you're in, and he'll craft a personalized playlist just for you — using real music from Netease Cloud Music & YouTube. Instantly plays when ready!
            </p>

            <form onSubmit={handleGenerateSmartPlaylist} className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. cozy night with warm cocoa / focus coding session"
                required
                value={smartPlaylistPrompt}
                onChange={(e) => setSmartPlaylistPrompt(e.target.value)}
                className="flex-1 bg-[#0A0A0A] border border-[rgba(255,255,255,0.08)] rounded px-3 py-1.5 text-xs text-[#F5F5F0] focus:outline-none focus:border-[#FF4D00]/50"
              />
              <button
                type="submit"
                disabled={isGeneratingPlaylist}
                className="px-4 bg-[#FF4D00] hover:bg-[#F5F5F0] hover:text-[#0A0A0A] disabled:bg-stone-700 text-[#0A0A0A] rounded text-xs font-bold transition-all cursor-pointer font-mono uppercase tracking-wider"
                id="btn-generate-playlist"
              >
                {isGeneratingPlaylist ? 'Crafting...' : 'Craft'}
              </button>
            </form>

            {/* Generated Playlist Output Area */}
            <AnimatePresence>
              {isGeneratingPlaylist && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 flex items-center gap-2 justify-center py-4 bg-[#0A0A0A] rounded border border-dashed border-stone-800 text-stone-400 text-xs font-mono"
                >
                  <RefreshCw className="animate-spin text-[#FF4D00]" size={14} />
                  Analyzing harmonic frequency response...
                </motion.div>
              )}

              {!isGeneratingPlaylist && generatedPlaylist.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3 bg-[#0A0A0A] p-2.5 rounded border border-[rgba(255,255,255,0.05)] space-y-1.5"
                >
                  <span className="font-mono text-[8px] uppercase font-bold text-stone-500 block mb-1">
                    AI Curated Tracks:
                  </span>
                  {generatedPlaylist.map((track, idx) => (
                    <button
                      key={idx}
                      onClick={() => handlePlayGeneratedTrack(track)}
                      className="w-full flex items-center justify-between text-left p-2 hover:bg-[#FF4D00]/10 rounded border border-transparent hover:border-[#FF4D00]/20 group transition-all text-xs font-sans cursor-pointer text-stone-300 hover:text-white"
                    >
                      <div className="flex items-center gap-2">
                        <Disc3 size={12} className="text-stone-500 group-hover:text-[#FF4D00] group-hover:animate-spin" />
                        <div>
                          <strong className="group-hover:text-[#FF4D00]">{track.track}</strong>
                          <span className="text-stone-500 font-mono text-[10px] ml-1">({track.artist})</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-[#FF4D00] opacity-0 group-hover:opacity-100 transition-opacity">
                        [PLAY ▶]
                      </span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* 3. Dashboard Footer */}
      <footer className="w-full max-w-7xl mx-auto border-t border-[rgba(255,255,255,0.08)] pt-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-500 font-mono relative gap-2 z-10">
        <div className="text-center sm:text-left">
          <span>PHANTOM RECEIVER CONSOLE · SERIAL 002-801-FM</span>
        </div>
        <div className="flex items-center gap-4">
          <span>POWERED BY DEEPSEEK + NETEASE CLOUD MUSIC</span>
          <span className="h-1 w-1 bg-stone-500 rounded-full"></span>
          <span>© 2026 MENGXUAN AUDIO INC</span>
        </div>
      </footer>
    </div>
  );
}
