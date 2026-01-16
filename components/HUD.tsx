
import React from 'react';
import { SystemState } from '../types';

interface HUDProps { state: SystemState; }

const HUD: React.FC<HUDProps> = ({ state }) => {
  const accentColor = state.threatLevel === 'CRITICAL' ? 'text-red-500' : state.threatLevel === 'ELEVATED' ? 'text-orange-500' : 'text-cyan-400';
  const barColor = state.threatLevel === 'CRITICAL' ? 'bg-red-500' : state.threatLevel === 'ELEVATED' ? 'bg-orange-500' : 'bg-cyan-400';

  return (
    <div className="fixed inset-0 pointer-events-none p-16 z-30 font-orbitron select-none overflow-hidden">
      {/* Top Left Header */}
      <div className="absolute top-12 left-12 flex items-center gap-8">
        <div className="relative">
          <div className={`w-16 h-16 border-2 ${accentColor} rotate-45 flex items-center justify-center animate-[pulse_2s_infinite]`}>
            <div className="w-8 h-8 border border-current -rotate-45" />
          </div>
          <div className="absolute inset-0 border border-white/5 animate-[spin_10s_linear_infinite]" />
        </div>
        <div className="flex flex-col">
          <span className={`text-3xl font-black tracking-[0.3em] ${accentColor} drop-shadow-[0_0_10px_rgba(34,211,238,0.3)]`}>J.A.R.V.I.S.</span>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-white/40 tracking-[0.4em] font-bold">CORE_OS_v18.0.ULTIMATE</span>
            <div className="h-[1px] w-12 bg-white/20" />
            <span className="text-[7px] text-cyan-600 font-bold uppercase tracking-widest">STARK_SECURE</span>
          </div>
        </div>
      </div>

      {/* Top Right Stats */}
      <div className="absolute top-12 right-12 text-right space-y-2">
        <div className={`text-[11px] font-black ${accentColor} tracking-[0.2em] uppercase`}>Neural_Link: OPTIC_HD_v4</div>
        <div className="flex items-center justify-end gap-3">
          <span className="text-[8px] text-white/30 uppercase tracking-widest font-bold">Uplink: {state.uplinkSpeed}</span>
          <div className={`w-1.5 h-1.5 rounded-full ${state.isAnalysingFrame ? 'bg-cyan-400 shadow-[0_0_12px_#22d3ee] animate-ping' : 'bg-green-500 shadow-[0_0_8px_#22c55e]'}`} />
        </div>
        <div className="text-[6px] text-white/10 uppercase tracking-[0.3em]">Neural_Sync: {state.isAnalysingFrame ? 'SYNCING_PIXELS' : 'STANDBY'} | FRAMES: {state.framesProcessed}</div>
      </div>

      {/* Dynamic Scan Area (Visual Only) */}
      <div className="absolute top-1/2 left-12 -translate-y-1/2 flex flex-col gap-8 opacity-40">
        <div className="w-48 h-[1px] bg-cyan-500/20" />
        <div className="flex gap-2">
            {[1, 2, 3, 4].map(i => (
                <div key={i} className={`w-1 h-8 ${barColor} animate-pulse`} style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
        </div>
        <div className="text-[8px] text-cyan-700 tracking-[0.5em] uppercase vertical-text">Sub-Matrix_Active</div>
      </div>

      {/* Bottom Interface */}
      <div className="absolute bottom-12 left-12 flex flex-col gap-6">
        <div className="flex items-end gap-6">
           <div className="flex flex-col gap-2">
              <span className="text-[8px] text-white/40 uppercase tracking-[0.5em] italic">Optic_Neural_Feed</span>
              <span className={`text-xs font-black ${accentColor} tracking-widest uppercase`}>
                Analysis: {state.isAnalysingFrame ? 'ACTIVE_SCAN' : 'READY'}
              </span>
           </div>
           <div className="w-32 h-8 border-l border-b border-white/10 p-1 flex items-end gap-0.5">
              {[40, 70, 50, 90, 60, 30, 80].map((h, i) => (
                <div key={i} className={`flex-1 ${barColor} transition-all duration-300 ${state.isAnalysingFrame ? 'opacity-100 scale-y-110' : 'opacity-40'}`} style={{ height: `${h}%` }} />
              ))}
           </div>
        </div>
        <div className="w-[400px] h-[2px] bg-white/5 overflow-hidden relative">
          <div className={`h-full ${barColor} shadow-[0_0_15px_rgba(34,211,238,0.8)] ${state.isAnalysingFrame ? 'animate-[loading_0.5s_linear_infinite]' : 'animate-[loading_4s_ease-in-out_infinite]'}`} style={{ width: '45%' }} />
        </div>
      </div>

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); width: 10%; }
          50% { transform: translateX(0%); width: 60%; }
          100% { transform: translateX(400px); width: 10%; }
        }
        .vertical-text {
            writing-mode: vertical-rl;
            text-orientation: mixed;
        }
      `}</style>
    </div>
  );
};

export default HUD;
