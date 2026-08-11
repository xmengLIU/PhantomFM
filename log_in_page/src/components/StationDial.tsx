import React from 'react';
import { Station } from '../types';

interface StationDialProps {
  stations: Station[];
  currentStation: Station;
  onStationSelect: (station: Station) => void;
}

export default function StationDial({ stations, currentStation, onStationSelect }: StationDialProps) {
  // Convert frequency to percentage for placing the indicator needle
  // 88 MHz is 0%, 108 MHz is 100%
  const getPercentage = (freq: number) => {
    return ((freq - 88) / (108 - 88)) * 100;
  };

  const needlePosition = getPercentage(currentStation.frequency);

  return (
    <div className="bg-[#111111] border border-[rgba(255,255,255,0.08)] rounded p-5 relative overflow-hidden font-sans">
      {/* Decorative dial background grid markings */}
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.015)_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

      {/* Tuner Scale Panel */}
      <div className="relative w-full h-24 bg-[#0A0A0A] border border-[rgba(255,255,255,0.06)] rounded p-4 flex flex-col justify-between shadow-inner select-none">
        
        {/* Major Tick Marks with Labels */}
        <div className="relative w-full h-12 border-b border-[rgba(255,255,255,0.08)] flex justify-between items-end pb-1 px-2">
          {/* We will draw tick marks from 88 to 108 */}
          {Array.from({ length: 11 }).map((_, i) => {
            const freq = 88 + i * 2;
            const isLabeled = freq === 88 || freq === 92 || freq === 96 || freq === 100 || freq === 104 || freq === 108;
            
            return (
              <div 
                key={freq} 
                className="flex flex-col items-center justify-end h-full relative"
                style={{ width: '4px' }}
              >
                {isLabeled && (
                  <span className="font-mono text-[9px] font-bold text-stone-500 absolute -top-5">
                    {freq}
                  </span>
                )}
                {/* Tick bar */}
                <div 
                  className={`rounded-2xs ${
                    isLabeled ? 'h-5 w-[1.5px] bg-stone-500' : 'h-2 w-[1px] bg-stone-700'
                  }`} 
                />
              </div>
            );
          })}

          {/* Additional fine subdivisions */}
          <div className="absolute inset-x-2 bottom-0 flex justify-between px-1 pointer-events-none opacity-20">
            {Array.from({ length: 41 }).map((_, i) => (
              <div key={i} className="h-1 w-[0.5px] bg-stone-500" />
            ))}
          </div>

          {/* Drag Overlay / Click Zones */}
          <div className="absolute inset-0 flex">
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
                  <div className="h-1.5 w-1.5 bg-stone-600 group-hover:bg-[#FF4D00] rounded-full mx-auto opacity-0 group-hover:opacity-100 transition-all duration-300" />
                </button>
              );
            })}
          </div>

          {/* Tuning Orange Needle */}
          <div 
            className="absolute top-0 bottom-0 w-[2px] bg-[#FF4D00] shadow-[0_0_8px_rgba(255,77,0,0.8)] pointer-events-none transition-all duration-500 ease-out z-10"
            style={{ left: `${needlePosition}%`, marginLeft: '-1px' }}
          >
            {/* Fine pointer cap dot */}
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#FF4D00] shadow-[0_0_4px_#FF4D00]" />
          </div>
        </div>

        {/* Quick Dial Station Names */}
        <div className="flex justify-between items-center text-[9px] font-mono font-bold text-stone-500 px-1 mt-1">
          <span>88 MHz</span>
          <div className="flex gap-4">
            {stations.map((st) => (
              <button
                key={st.frequency}
                onClick={() => onStationSelect(st)}
                className={`transition-colors uppercase hover:text-[#FF4D00] cursor-pointer ${
                  st.frequency === currentStation.frequency ? 'text-[#FF4D00] font-black underline' : 'text-stone-600'
                }`}
              >
                {st.frequency}
              </button>
            ))}
          </div>
          <span>108 MHz</span>
        </div>
      </div>

      {/* Primary Readout & Preset Info */}
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[rgba(255,255,255,0.06)] pt-4">
        <div>
          <span className="font-mono text-[9px] uppercase tracking-wider text-stone-500 block leading-none mb-1">
            FREQUENCY TUNER
          </span>
          <h2 className="font-mono text-4xl font-extrabold text-[#F5F5F0] tracking-tight flex items-baseline">
            {currentStation.frequency.toFixed(1)}
            <span className="text-sm text-stone-400 ml-1 font-semibold font-sans">MHz</span>
          </h2>
        </div>

        <div className="text-center sm:text-right">
          <span className="font-mono text-[9px] uppercase tracking-wider text-stone-500 block leading-none mb-1">
            CURRENT STATION Preset
          </span>
          <h3 className="font-serif text-lg font-black text-[#FF4D00] italic uppercase leading-tight">
            {currentStation.name}
          </h3>
          <span className="font-mono text-[10px] text-stone-400 block leading-none mt-1">
            📻 {currentStation.genre}
          </span>
        </div>
      </div>
    </div>
  );
}
