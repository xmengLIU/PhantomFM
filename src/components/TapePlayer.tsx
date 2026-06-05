import React from "react";

interface TapePlayerProps {
  isPlaying: boolean;
  accentColor: string; // e.g. "amber", "fuchsia", "cyan", "emerald"
  tapeLabel: string;
  artistLabel: string;
}

export default function TapePlayer({ isPlaying, accentColor, tapeLabel, artistLabel }: TapePlayerProps) {
  // Iconic signal orange theme accent for Braun Design (#FF5F00)
  let activeSignalColor = "bg-[#FF5F00]";
  let activeGlow = "shadow-[0_0_10px_rgba(255,95,0,0.3)]";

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
      className={`w-full max-w-sm mx-auto bg-[#F3F3F3] p-4 rounded-md border border-[#CCCCCC] shadow-md relative ${activeGlow} overflow-hidden`}
    >
      {/* Sleek metallic top border */}
      <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#CCCCCC] via-[#EAEAEA] to-[#CCCCCC]" />
      
      <div className="flex justify-between items-center px-1 mb-2">
        <div className="text-[8px] font-mono font-bold text-[#777777] tracking-widest uppercase">
          STEREO CASSETTE SYSTEM
        </div>
        <div className="text-[8px] font-mono font-bold text-[#777777] tracking-widest uppercase">
          MODEL FM-801
        </div>
      </div>

      {/* Modern transparent dark cassette bay window */}
      <div className="w-full aspect-[1.58/1] bg-[#1C1C1C] rounded-md p-3.5 relative flex flex-col justify-between border border-[#BBBBBB] shadow-inner">
        {/* Cassette faceplate label with signature lines */}
        <div className="w-full h-[65%] bg-[#282828] rounded border border-neutral-700/60 p-2 relative flex flex-col justify-between">
          {/* Subtle horizontal Braun accent rules */}
          <div className="absolute inset-x-0 top-1 h-[1px] bg-[#FF5F00]/30" />
          <div className="absolute inset-x-0 top-2 h-[1px] bg-neutral-600/40" />

          {/* Text labels in clean sans-serif/mono pairings */}
          <div className="relative z-10 flex justify-between items-start">
            <div className="max-w-[75%]">
              <div className="text-[10px] font-medium text-neutral-100 truncate tracking-tight font-sans uppercase">
                {tapeLabel || "STANDBY MODE"}
              </div>
              <div className="text-[8px] font-mono text-neutral-400 truncate tracking-wide mt-0.5">
                {artistLabel || "SYSTEM SEARCHING"}
              </div>
            </div>
            <div>
              <span className="text-[8px] font-mono font-bold text-[#FF5F00] bg-neutral-900 border border-neutral-800 px-1 py-0.5 rounded">
                A-SIDE
              </span>
            </div>
          </div>

          {/* Reel-to-reel window */}
          <div className="w-4/5 h-9 bg-neutral-950 rounded border border-neutral-800 mx-auto relative flex items-center justify-around overflow-hidden p-0.5 shadow-inner">
            <div className="absolute inset-0 bg-neutral-900/40 z-0 pointer-events-none" />

            {/* Left Wheel */}
            <div className="relative z-10 flex flex-col items-center">
              <div 
                className={`w-6.5 h-6.5 rounded-full border border-dashed border-neutral-700 bg-neutral-800 flex items-center justify-center p-0.5 ${
                  isPlaying ? "animate-spin [animation-duration:5s]" : ""
                }`}
              >
                {/* Hub */}
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-950 border border-neutral-700 flex items-center justify-center">
                  <div className="w-1 h-1 rounded-full bg-[#FF5F00]" />
                </div>
              </div>
            </div>

            {/* Scale indicator inside cassette */}
            <div className="text-[7.5px] font-mono text-[#777777] z-10 select-none flex flex-col items-center leading-none">
              <span>C-90</span>
              <span className="text-[6px] text-neutral-600 mt-0.5">100 50 0</span>
            </div>

            {/* Right Wheel */}
            <div className="relative z-10 flex flex-col items-center">
              <div 
                className={`w-6.5 h-6.5 rounded-full border border-dashed border-neutral-700 bg-neutral-800 flex items-center justify-center p-0.5 ${
                  isPlaying ? "animate-spin [animation-duration:5s]" : ""
                }`}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-950 border border-neutral-700 flex items-center justify-center">
                  <div className="w-1 h-1 rounded-full bg-[#FF5F00]" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cassette bottom trapezoidal bracket details */}
        <div className="w-11/12 h-6 bg-[#161616] rounded-b-sm mx-auto relative border-t border-neutral-850 flex items-center justify-around px-10">
          <div className="w-1.5 h-1.5 rounded-full bg-neutral-700" />
          <div className="w-1 h-2 bg-neutral-800 rounded-xs" />
          <div className="w-3.5 h-2 bg-neutral-800 rounded-xs border-r border-neutral-900" />
          <div className="w-1 h-2 bg-neutral-800 rounded-xs" />
          <div className="w-1.5 h-1.5 rounded-full bg-neutral-700" />
        </div>
      </div>

      {/* Clean high fidelity label */}
      <div className="mt-2.5 flex justify-between text-[7px] font-mono text-[#888888] font-bold uppercase tracking-wider px-1">
        <span>BIAS: NORMAL (120µs)</span>
        <span>HIGH PRECISION MECH</span>
      </div>
    </div>
  );
}

