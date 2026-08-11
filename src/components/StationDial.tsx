import React from 'react';
import { StationUIData } from '../types';

interface StationDialProps {
  stations: StationUIData[];
  currentStation: StationUIData;
  onStationSelect: (station: StationUIData) => void;
}

export default function StationDial({ stations, currentStation, onStationSelect }: StationDialProps) {
  // Convert frequency to percentage for placing the indicator needle
  // 88 MHz is 0%, 108 MHz is 100%
  const getPercentage = (freq: number) => {
    return ((freq - 88) / (108 - 88)) * 100;
  };

  const needlePosition = getPercentage(currentStation.frequency);

  return (
    <div className="bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded-lg p-4 relative overflow-hidden font-serif shadow-xl">
      {/* Decorative dial background grid markings */}
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,77,0,0.015)_1.5px,transparent_1.5px)] [background-size:16px_16px] pointer-events-none animate-pulse" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF4D00]/5 rounded-full filter blur-2xl pointer-events-none" />

      {/* Tuner Scale Panel */}
      <div className="relative w-full h-28 bg-[#070707] border border-[rgba(255,255,255,0.05)] rounded-md p-4 flex flex-col justify-between shadow-2xl overflow-hidden select-none">
        {/* Glass reflection sheen */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.08] pointer-events-none z-20" />
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-white/[0.1] z-20" />
        
        {/* Major Tick Marks with Labels */}
        <div className="relative w-full h-14 border-b border-[rgba(255,255,255,0.06)] flex justify-between items-end pb-1.5 px-3 z-10">
          {/* We will draw tick marks from 88 to 108 */}
          {Array.from({ length: 11 }).map((_, i) => {
            const freq = 88 + i * 2;
            const isLabeled = freq === 88 || freq === 92 || freq === 96 || freq === 100 || freq === 104 || freq === 108;
            const isActive = Math.abs(currentStation.frequency - freq) < 1;
            
            return (
              <div 
                key={freq} 
                className="flex flex-col items-center justify-end h-full relative"
                style={{ width: '6px' }}
              >
                {isLabeled && (
                  <span className={`font-mono text-[9px] font-bold tracking-tight absolute -top-5 transition-all duration-300 ${
                    isActive ? 'text-[#FF4D00] drop-shadow-[0_0_3px_rgba(255,77,0,0.5)] scale-110' : 'text-stone-500'
                  }`}>
                    {freq}
                  </span>
                )}
                {/* Tick bar */}
                <div 
                  className={`rounded-full transition-all duration-300 ${
                    isLabeled 
                      ? isActive 
                        ? 'h-6 w-[2px] bg-[#FF4D00] shadow-[0_0_4px_#FF4D00]' 
                        : 'h-5 w-[1.5px] bg-stone-500' 
                      : isActive 
                        ? 'h-3.5 w-[1px] bg-[#FF4D00]/60' 
                        : 'h-2 w-[1px] bg-stone-700'
                  }`} 
                />
              </div>
            );
          })}

          {/* Additional fine subdivisions */}
          <div className="absolute inset-x-3 bottom-0 flex justify-between px-1 pointer-events-none opacity-25">
            {Array.from({ length: 41 }).map((_, i) => (
              <div key={i} className="h-1.5 w-[0.5px] bg-stone-600" />
            ))}
          </div>

          {/* Drag Overlay / Click Zones */}
          <div className="absolute inset-0 flex z-30">
            {stations.map((station) => {
              const leftPercent = getPercentage(station.frequency);
              return (
                <button
                  key={station.frequency}
                  onClick={() => onStationSelect(station)}
                  className="absolute top-0 bottom-0 w-8 -ml-4 cursor-pointer focus:outline-none group"
                  style={{ left: `${leftPercent}%` }}
                  title={`Tune to ${station.name} (${station.frequency} MHz)`}
                >
                  <div className="h-2 w-2 bg-stone-600 group-hover:bg-[#FF4D00] rounded-full mx-auto opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-[0_0_4px_rgba(255,77,0,0.8)]" />
                </button>
              );
            })}
          </div>

          {/* Tuning Orange Needle */}
          <div 
            className="absolute top-0 bottom-0 w-[2px] bg-[#FF4D00] shadow-[0_0_10px_rgba(255,77,0,0.9)] pointer-events-none transition-all duration-500 ease-out z-10"
            style={{ left: `${needlePosition}%`, marginLeft: '-1px' }}
          >
            {/* Fine pointer cap dot */}
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#FF4D00] shadow-[0_0_6px_#FF4D00] border border-black/30" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#FF4D00] shadow-[0_0_4px_#FF4D00]" />
          </div>
        </div>

        {/* Quick Dial Station Names */}
        <div className="flex justify-between items-center text-[9px] font-mono font-bold text-stone-500 px-1 mt-1 z-10">
          <span className="tracking-widest">88 MHz</span>
          <div className="flex gap-4">
            {stations.map((st) => (
              <button
                key={st.frequency}
                onClick={() => onStationSelect(st)}
                className={`transition-all uppercase hover:text-[#FF4D00] cursor-pointer hover:scale-105 ${
                  st.frequency === currentStation.frequency ? 'text-[#FF4D00] font-black underline decoration-[2px] underline-offset-4' : 'text-stone-600'
                }`}
              >
                {st.frequency}
              </button>
            ))}
          </div>
          <span className="tracking-widest">108 MHz</span>
        </div>
      </div>

      {/* Primary Readout & Preset Info */}
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[rgba(255,255,255,0.06)] pt-3">
        <div>
          <span className="font-mono text-[9px] tracking-[0.2em] text-stone-500 block leading-none mb-1.5">
            Frequency tuner
          </span>
          <h2 className="font-mono text-4xl font-extrabold text-[#F5F5F0] tracking-tight flex items-baseline leading-none">
            {currentStation.frequency.toFixed(1)}
            <span className="text-sm text-[#FF4D00] ml-1.5 font-bold font-mono">MHz</span>
          </h2>
        </div>

        <div className="text-center sm:text-right">
          <span className="font-mono text-[9px] tracking-[0.2em] text-stone-500 block leading-none mb-1.5">
            Current station preset
          </span>
          <h3 className="font-serif text-xl font-bold text-[#FF4D00] italic leading-none tracking-wide">
            {currentStation.name}
          </h3>
          <span className="font-mono text-[10px] text-stone-400 block leading-none mt-2 font-bold tracking-wide">
            📻 {currentStation.genre}
          </span>
        </div>
      </div>
    </div>
  );
}
