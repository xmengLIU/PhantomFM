import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, Square, FastForward, Rewind } from 'lucide-react';

interface CassetteTapeProps {
  isPlaying: boolean;
  onPlayToggle: () => void;
  onStop: () => void;
  trackName: string;
  artistName: string;
  showControls?: boolean;
}

export default function CassetteTape({ isPlaying, onPlayToggle, onStop, trackName, artistName, showControls = true }: CassetteTapeProps) {
  const [deckMessage, setDeckMessage] = useState<string>('');

  const triggerDeckMessage = (msg: string) => {
    setDeckMessage(msg);
    setTimeout(() => {
      setDeckMessage('');
    }, 2500);
  };

  return (
    <div className="bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded-lg p-4 font-serif shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-stone-500/[0.02] rounded-full pointer-events-none" />
      <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-2 mb-3">
        <span className="font-mono text-[9px] tracking-[0.15em] text-stone-500 font-extrabold">
          Stereo Cassette System
        </span>
        <span className="font-mono text-[9px] tracking-[0.15em] text-[#FF4D00] font-extrabold">
          Model Fm-801
        </span>
      </div>

      {/* 1. Cassette Body */}
      <div className="relative w-full aspect-[16/10] min-h-[180px] sm:min-h-[200px] bg-[#070707] border border-[rgba(255,255,255,0.08)] rounded-lg p-3 flex flex-col justify-between overflow-hidden shadow-2xl">
        {/* Subtle diagonal gloss shine lines */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.06] pointer-events-none z-20" />
        <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(0,0,0,0.6)_0%,transparent_40%,transparent_60%,rgba(0,0,0,0.6)_100%)] pointer-events-none z-10" />

        {/* Golden-ratio tape label cutout */}
        <div className="relative z-10 w-full h-[78%] bg-[#121212] border border-[rgba(255,255,255,0.04)] rounded-md p-3 flex flex-col justify-between shadow-inner">
          
          {/* Label Top (Branding Lines) */}
          <div className="flex justify-between items-start">
            <div className="flex flex-col">
              <span className="font-serif text-xs font-black text-[#F5F5F0] tracking-wider leading-none">
                Phantom Premium
              </span>
              <span className="font-mono text-[6px] text-[#FF4D00] mt-1 font-bold tracking-widest">
                Chrome Position Type Ii · Auto-reverse
              </span>
            </div>
            <span className="font-mono text-[9px] font-black text-[#FF4D00] border border-[#FF4D00]/50 px-2 py-0.5 bg-[#070707] rounded shadow-[0_0_4px_rgba(255,77,0,0.3)]">
              A-Side
            </span>
          </div>

          {/* Cassette Center Window (The Reels Area) */}
          <div className="relative w-11/12 mx-auto h-12 bg-[#070707] border border-stone-900 rounded flex justify-between items-center px-6 overflow-hidden shadow-inner">
            {/* Window Glass Highlights */}
            <div className="absolute inset-0 bg-linear-to-b from-white/[0.04] to-transparent pointer-events-none" />

            {/* Left Reel Cog with rotating mechanical lines */}
            <div className="relative w-8 h-8 rounded-full border border-stone-800 bg-[#121212] flex items-center justify-center shadow-lg shrink-0">
              <motion.div
                animate={isPlaying ? { rotate: 360 } : {}}
                transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
                className="w-7 h-7 rounded-full flex items-center justify-center relative"
              >
                {/* Visual cog spoke lines */}
                {Array.from({ length: 6 }).map((_, i) => (
                  <div 
                    key={i} 
                    className="absolute w-[2px] h-full bg-[#FF4D00]/40 rounded-full" 
                    style={{ transform: `rotate(${i * 30}deg)` }}
                  />
                ))}
                <div className="w-4 h-4 bg-[#070707] border border-[#FF4D00]/20 rounded-full z-10 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-[#FF4D00] rounded-full" />
                </div>
              </motion.div>
            </div>

            {/* Tape spooled layer display */}
            <div className="flex-1 h-4 mx-3 bg-stone-950 relative rounded-sm border border-stone-900/50 overflow-hidden flex items-center">
              <div className="h-full bg-amber-950/40 border-r border-[#FF4D00]/20 w-[65%] transition-all duration-1000" />
              <span className="absolute inset-0 text-[7px] font-mono font-bold text-stone-700 flex items-center justify-center select-none tracking-widest">
                Tape index
              </span>
            </div>

            {/* Right Reel Cog */}
            <div className="relative w-8 h-8 rounded-full border border-stone-800 bg-[#121212] flex items-center justify-center shadow-lg shrink-0">
              <motion.div
                animate={isPlaying ? { rotate: 360 } : {}}
                transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
                className="w-7 h-7 rounded-full flex items-center justify-center relative"
              >
                {/* Visual cog spoke lines */}
                {Array.from({ length: 6 }).map((_, i) => (
                  <div 
                    key={i} 
                    className="absolute w-[2px] h-full bg-[#FF4D00]/40 rounded-full" 
                    style={{ transform: `rotate(${i * 30}deg)` }}
                  />
                ))}
                <div className="w-4 h-4 bg-[#070707] border border-[#FF4D00]/20 rounded-full z-10 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-[#FF4D00] rounded-full" />
                </div>
              </motion.div>
            </div>
          </div>

          {/* Tape Label Info (Song Track Info) */}
          <div className="flex justify-between items-end border-t border-[rgba(255,255,255,0.03)] pt-2 mt-1">
            <div className="w-2/3 truncate">
              <span className="font-serif text-sm font-bold text-[#F5F5F0] block truncate leading-tight tracking-wide">
                {trackName}
              </span>
              <span className="font-mono text-[10px] text-[#FF4D00] block leading-none font-bold mt-0.5">
                {artistName}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Cassette Trapeze Outlines with screws */}
        <div className="w-full h-[14%] bg-[#0A0A0A] flex justify-between items-center px-4 relative border-t border-stone-900">
          <div className="w-3 h-3 rounded-full bg-stone-950 border border-stone-800 flex items-center justify-center">
            <div className="w-1 h-[1px] bg-stone-700 rotate-45" />
          </div>
          <div className="w-28 h-4 bg-[#111111] border-x border-t border-[rgba(255,255,255,0.03)] flex justify-between px-2 items-center rounded-t-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-stone-950" />
            <div className="w-3 h-1 bg-stone-900 rounded-sm" />
            <div className="w-1.5 h-1.5 rounded-full bg-stone-950" />
          </div>
          <div className="w-3 h-3 rounded-full bg-stone-950 border border-stone-800 flex items-center justify-center">
            <div className="w-1 h-[1px] bg-stone-700 -rotate-45" />
          </div>
        </div>
      </div>

      {/* Deck message toast */}
      {deckMessage && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-[#FF4D00] text-[#0A0A0A] text-[10px] font-mono font-bold px-3 py-1 rounded-full shadow-lg animate-pulse">
          {deckMessage}
        </div>
      )}

      {/* 2. Audio Deck Controls */}
      {showControls && <div className="mt-3 grid grid-cols-5 gap-2">
        <button
          onClick={onPlayToggle}
          className={`flex flex-col items-center justify-center py-2.5 rounded-md border transition-all duration-300 cursor-pointer active:scale-95 shadow-md ${
            isPlaying 
              ? 'bg-[#FF4D00] text-[#0A0A0A] border-[#FF4D00] font-black shadow-[0_0_12px_rgba(255,77,0,0.25)]' 
              : 'bg-[#161616] hover:bg-[#222222] text-[#F5F5F0] border-[rgba(255,255,255,0.06)] hover:border-[#FF4D00]/30'
          }`}
          id="btn-tape-play"
          title={isPlaying ? 'Pause Tape' : 'Play Tape'}
        >
          {isPlaying ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
          <span className="font-mono text-[8px] font-black mt-1.5 tracking-wider">
            {isPlaying ? 'Pause' : 'Play'}
          </span>
        </button>
 
        <button
          onClick={onStop}
          className="flex flex-col items-center justify-center py-2.5 bg-[#161616] hover:bg-[#222222] text-[#F5F5F0] border border-[rgba(255,255,255,0.06)] hover:border-[#FF4D00]/30 rounded-md transition-all duration-200 cursor-pointer active:scale-95 shadow-md"
          id="btn-tape-stop"
          title="Stop Tape"
        >
          <Square size={12} fill="currentColor" />
          <span className="font-mono text-[8px] font-black mt-1.5 tracking-wider">Stop</span>
        </button>
 
        <button
          onClick={() => triggerDeckMessage('Rewinding...')}
          className="flex flex-col items-center justify-center py-2.5 bg-[#161616] hover:bg-[#222222] text-[#F5F5F0] border border-[rgba(255,255,255,0.06)] hover:border-[#FF4D00]/30 rounded-md transition-all duration-200 cursor-pointer active:scale-95 shadow-md"
          id="btn-tape-rewind"
          title="Rewind"
        >
          <Rewind size={13} />
          <span className="font-mono text-[8px] font-black mt-1.5 tracking-wider">Rew</span>
        </button>
 
        <button
          onClick={() => triggerDeckMessage('Ffwd...')}
          className="flex flex-col items-center justify-center py-2.5 bg-[#161616] hover:bg-[#222222] text-[#F5F5F0] border border-[rgba(255,255,255,0.06)] hover:border-[#FF4D00]/30 rounded-md transition-all duration-200 cursor-pointer active:scale-95 shadow-md"
          id="btn-tape-ffwd"
          title="Fast Forward"
        >
          <FastForward size={13} />
          <span className="font-mono text-[8px] font-black mt-1.5 tracking-wider">Ffwd</span>
        </button>
 
        {/* Tactile REC button */}
        <button
          onClick={() => triggerDeckMessage('Read-only')}
          className="flex flex-col items-center justify-center py-2.5 bg-[#161616] hover:bg-[#222222] text-stone-600 border border-[rgba(255,255,255,0.04)] rounded-md transition-all duration-200 cursor-pointer active:scale-95 shadow-md"
          id="btn-tape-rec"
          title="Record"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-red-600/30 border border-red-600/50" />
          <span className="font-mono text-[8px] font-black mt-1.5 tracking-wider">Rec</span>
        </button>
      </div>}
    </div>
  );
}
