import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, Square, FastForward, Rewind } from 'lucide-react';

interface CassetteTapeProps {
  isPlaying: boolean;
  onPlayToggle: () => void;
  onStop: () => void;
  trackName: string;
  artistName: string;
}

export default function CassetteTape({ isPlaying, onPlayToggle, onStop, trackName, artistName }: CassetteTapeProps) {
  const [deckMessage, setDeckMessage] = useState<string>('');

  const triggerDeckMessage = (msg: string) => {
    setDeckMessage(msg);
    setTimeout(() => {
      setDeckMessage('');
    }, 2500);
  };

  return (
    <div className="bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded p-4 font-sans">
      <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-2 mb-3">
        <span className="font-mono text-[9px] uppercase tracking-wider text-stone-500 font-bold">
          Stereo Cassette System
        </span>
        <span className="font-mono text-[9px] uppercase tracking-wider text-[#FF4D00] font-bold">
          Model FM-801
        </span>
      </div>

      {/* 1. Cassette Body */}
      <div className="relative w-full aspect-video bg-[#0A0A0A] border border-[rgba(255,255,255,0.1)] rounded-lg p-3 flex flex-col justify-between overflow-hidden shadow-2xl">
        {/* Cassette Texture Lines */}
        <div className="absolute inset-0 bg-linear-to-b from-white/5 to-transparent pointer-events-none" />

        {/* Tape Label Area */}
        <div className="relative z-10 w-full h-[75%] bg-[#161616] border border-[#FF4D00]/30 rounded p-3 flex flex-col justify-between">
          
          {/* Label Top (Branding Lines) */}
          <div className="flex justify-between items-start">
            <div className="flex flex-col">
              <span className="font-serif text-[11px] font-black uppercase text-[#F5F5F0] tracking-wide leading-none">
                PHANTOM PREMIUM
              </span>
              <span className="font-mono text-[6px] text-stone-500 uppercase mt-0.5">
                Chrome Position TYPE II · Normal Bias
              </span>
            </div>
            <span className="font-mono text-[9px] font-black text-[#FF4D00] border border-[#FF4D00]/40 px-1.5 py-0.5 bg-[#0A0A0A] rounded">
              A-SIDE
            </span>
          </div>

          {/* Cassette Center Window (The Reels Area) */}
          <div className="relative w-3/4 mx-auto h-12 bg-[#0A0A0A] border border-[rgba(255,255,255,0.06)] rounded-full flex justify-between items-center px-4 overflow-hidden shadow-inner">
            {/* Left Reel Cog */}
            <div className="relative w-8 h-8 rounded-full border border-stone-800 bg-stone-950 flex items-center justify-center">
              <motion.div
                animate={isPlaying ? { rotate: 360 } : {}}
                transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
                className="w-6 h-6 border-4 border-dashed border-[#FF4D00]/40 rounded-full flex items-center justify-center"
              >
                <div className="w-2 h-2 bg-stone-950 rounded-full" />
              </motion.div>
            </div>

            {/* Simulated Tape Roll Thickness */}
            <div className="flex-1 h-1.5 mx-2 bg-stone-900 relative rounded-full overflow-hidden">
              <div className="absolute top-0 bottom-0 left-0 bg-[#FF4D00]/30 w-1/2" />
            </div>

            {/* Right Reel Cog */}
            <div className="relative w-8 h-8 rounded-full border border-stone-800 bg-stone-950 flex items-center justify-center">
              <motion.div
                animate={isPlaying ? { rotate: 360 } : {}}
                transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
                className="w-6 h-6 border-4 border-dashed border-[#FF4D00]/40 rounded-full flex items-center justify-center"
              >
                <div className="w-2 h-2 bg-stone-950 rounded-full" />
              </motion.div>
            </div>
          </div>

          {/* Tape Label Info (Song Track Info) */}
          <div className="flex justify-between items-end">
            <div className="w-2/3 truncate">
              <span className="font-mono text-[7px] text-stone-500 block uppercase tracking-wider leading-none mb-0.5">
                Now Spooling:
              </span>
              <span className="font-serif text-xs font-black text-[#F5F5F0] block truncate leading-tight uppercase">
                {trackName}
              </span>
              <span className="font-mono text-[9px] text-[#FF4D00] block leading-none">
                {artistName}
              </span>
            </div>
            <div className="text-right font-mono text-[8px] text-stone-500 font-bold">
              {deckMessage ? (
                <span className="text-[#FF4D00] animate-pulse uppercase">{deckMessage}</span>
              ) : (
                'DOLBY B-C NR'
              )}
            </div>
          </div>
        </div>

        {/* Bottom Cassette Trapeze Outlines */}
        <div className="w-full h-[18%] bg-stone-950 flex justify-center items-center px-6 relative">
          <div className="w-24 h-4 bg-[#111111] border-x border-t border-[rgba(255,255,255,0.04)] flex justify-between px-2 items-center rounded-t-sm">
            <div className="w-2 h-2 rounded-full bg-stone-950" />
            <div className="w-2.5 h-1.5 bg-stone-900 rounded-sm" />
            <div className="w-2 h-2 rounded-full bg-stone-950" />
          </div>
        </div>
      </div>

      {/* 2. Audio Deck Controls */}
      <div className="mt-4 grid grid-cols-5 gap-1.5">
        <button
          onClick={onPlayToggle}
          className={`flex flex-col items-center justify-center py-2.5 rounded border transition-all cursor-pointer ${
            isPlaying 
              ? 'bg-[#FF4D00] text-[#0A0A0A] border-[#FF4D00] font-black' 
              : 'bg-[#1a1a1a] hover:bg-[#222] text-[#F5F5F0] border-[rgba(255,255,255,0.08)]'
          }`}
          id="btn-tape-play"
          title={isPlaying ? 'Pause Tape' : 'Play Tape'}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          <span className="font-mono text-[8px] font-bold uppercase mt-1">
            {isPlaying ? 'PAUSE' : 'PLAY'}
          </span>
        </button>

        <button
          onClick={onStop}
          className="flex flex-col items-center justify-center py-2.5 bg-[#1a1a1a] hover:bg-[#222] text-[#F5F5F0] border border-[rgba(255,255,255,0.08)] rounded transition-all cursor-pointer"
          id="btn-tape-stop"
          title="Stop Tape"
        >
          <Square size={13} fill="currentColor" />
          <span className="font-mono text-[8px] font-bold uppercase mt-1">STOP</span>
        </button>

        <button
          onClick={() => triggerDeckMessage('REWINDING...')}
          className="flex flex-col items-center justify-center py-2.5 bg-[#1a1a1a] hover:bg-[#222] text-[#F5F5F0] border border-[rgba(255,255,255,0.08)] rounded transition-all cursor-pointer"
          id="btn-tape-rewind"
          title="Rewind"
        >
          <Rewind size={14} />
          <span className="font-mono text-[8px] font-bold uppercase mt-1">REW</span>
        </button>

        <button
          onClick={() => triggerDeckMessage('FFWDING...')}
          className="flex flex-col items-center justify-center py-2.5 bg-[#1a1a1a] hover:bg-[#222] text-[#F5F5F0] border border-[rgba(255,255,255,0.08)] rounded transition-all cursor-pointer"
          id="btn-tape-ffwd"
          title="Fast Forward"
        >
          <FastForward size={14} />
          <span className="font-mono text-[8px] font-bold uppercase mt-1">FFWD</span>
        </button>

        {/* Tactile REC button */}
        <button
          onClick={() => triggerDeckMessage('READ-ONLY MEDIA')}
          className="flex flex-col items-center justify-center py-2.5 bg-[#1a1a1a] hover:bg-[#222] text-stone-600 border border-[rgba(255,255,255,0.04)] rounded transition-all cursor-pointer"
          id="btn-tape-rec"
          title="Record"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-red-600/40" />
          <span className="font-mono text-[8px] font-bold uppercase mt-1">REC</span>
        </button>
      </div>
    </div>
  );
}
