import React from "react";

interface TapePlayerProps {
  isPlaying: boolean;
  accentColor: string; // e.g. "amber", "fuchsia", "cyan", "emerald"
  tapeLabel: string;
  artistLabel: string;
}

export default function TapePlayer({ isPlaying, accentColor, tapeLabel, artistLabel }: TapePlayerProps) {
  // Editorial accent: #FF4D00
  let activeSignalColor = "bg-[#FF4D00]";
  let activeGlow = "shadow-[0_0_10px_rgba(255,77,0,0.3)]";

  if (accentColor === "fuchsia") {
    activeSignalColor = "bg-fuchsia-600";
    activeGlow = "shadow-[0_0_10px_rgba(217,70,239,0.2)]";
  } else if (accentColor === "cyan") {
    activeSignalColor = "bg-cyan-600";
    activeGlow = "shadow-[0_0_10px_rgba(6,182,212,0.2)]";
  } else if (accentColor === "emerald") {
    activeSignalColor = "bg-emerald-600";
    activeGlow = "shadow-[0_0_10px_rgba(16,185,129,0.2)]";
  }

  return (
    <div
      id="retro-cassette-deck"
      className={`w-full max-w-sm mx-auto bg-[#111111] p-4 rounded border border-[rgba(255,255,255,0.08)] shadow-md relative ${activeGlow} overflow-hidden`}
    >
      {/* Sleek top accent bar */}
      <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-stone-800 via-stone-700 to-stone-800" />

      <div className="flex justify-between items-center px-1 mb-2">
        <div className="text-[8px] font-serif font-bold text-stone-500 tracking-widest">
          Stereo Cassette System
        </div>
        <div className="text-[8px] font-serif font-bold text-[#FF4D00] tracking-widest">
          Model FM-801
        </div>
      </div>

      {/* Dark cassette bay window */}
      <div className="w-full aspect-[1.58/1] bg-[#0A0A0A] rounded-md p-3.5 relative flex flex-col justify-between border border-[rgba(255,255,255,0.06)] shadow-inner">
        {/* Cassette faceplate label */}
        <div className="w-full h-[65%] bg-[#161616] rounded border border-[#FF4D00]/20 p-2 relative flex flex-col justify-between">
          {/* Accent rules */}
          <div className="absolute inset-x-0 top-1 h-[1px] bg-[#FF4D00]/20" />
          <div className="absolute inset-x-0 top-2 h-[1px] bg-stone-800/40" />

          {/* Text labels */}
          <div className="relative z-10 flex justify-between items-start">
            <div className="max-w-[75%]">
              <div className="text-[10px] font-medium text-[#F5F5F0] truncate tracking-tight font-serif">
                {tapeLabel || "Standby Mode"}
              </div>
              <div className="text-[8px] font-serif text-stone-400 truncate tracking-wide mt-0.5">
                {artistLabel || "System Searching"}
              </div>
            </div>
            <div>
              <span className="text-[8px] font-serif font-bold text-[#FF4D00] bg-[#0A0A0A] border border-[#FF4D00]/30 px-1 py-0.5 rounded">
                A-Side
              </span>
            </div>
          </div>

          {/* Reel-to-reel window */}
          <div className="w-4/5 h-9 bg-stone-950 rounded border border-stone-800 mx-auto relative flex items-center justify-around overflow-hidden p-0.5 shadow-inner">
            <div className="absolute inset-0 bg-stone-900/40 z-0 pointer-events-none" />

            {/* Left Wheel */}
            <div className="relative z-10 flex flex-col items-center">
              <div
                className={`w-6.5 h-6.5 rounded-full border border-dashed border-stone-700 bg-stone-800 flex items-center justify-center p-0.5 ${
                  isPlaying ? "animate-spin [animation-duration:5s]" : ""
                }`}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-stone-950 border border-stone-700 flex items-center justify-center">
                  <div className={`w-1 h-1 rounded-full ${activeSignalColor}`} />
                </div>
              </div>
            </div>

            {/* Scale indicator */}
            <div className="text-[7.5px] font-serif text-stone-500 z-10 select-none flex flex-col items-center leading-none">
              <span>C-90</span>
              <span className="text-[6px] text-stone-600 mt-0.5">100 50 0</span>
            </div>

            {/* Right Wheel */}
            <div className="relative z-10 flex flex-col items-center">
              <div
                className={`w-6.5 h-6.5 rounded-full border border-dashed border-stone-700 bg-stone-800 flex items-center justify-center p-0.5 ${
                  isPlaying ? "animate-spin [animation-duration:5s]" : ""
                }`}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-stone-950 border border-stone-700 flex items-center justify-center">
                  <div className={`w-1 h-1 rounded-full ${activeSignalColor}`} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cassette bottom bracket */}
        <div className="w-11/12 h-6 bg-stone-950 rounded-b-sm mx-auto relative border-t border-stone-800 flex items-center justify-around px-10">
          <div className="w-1.5 h-1.5 rounded-full bg-stone-700" />
          <div className="w-1 h-2 bg-stone-800 rounded-xs" />
          <div className="w-3.5 h-2 bg-stone-800 rounded-xs border-r border-stone-900" />
          <div className="w-1 h-2 bg-stone-800 rounded-xs" />
          <div className="w-1.5 h-1.5 rounded-full bg-stone-700" />
        </div>
      </div>

      {/* Bottom labels */}
      <div className="mt-2.5 flex justify-between text-[7px] font-serif text-stone-500 font-bold tracking-wider px-1">
        <span>Bias: Normal (120µs)</span>
        <span>High Precision Mech</span>
      </div>
    </div>
  );
}
