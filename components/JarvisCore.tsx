
import React from 'react';
import { AppStatus } from '../types';

interface JarvisCoreProps {
  status: AppStatus;
  threatLevel: string;
  isAnalysing?: boolean;
  onClick: () => void;
}

const JarvisCore: React.FC<JarvisCoreProps> = ({ status, threatLevel, isAnalysing, onClick }) => {
  const isSpeaking = status === AppStatus.SPEAKING;
  const isListening = status === AppStatus.LISTENING;
  const isInitializing = status === AppStatus.INITIALIZING;
  
  const colorClass = threatLevel === 'CRITICAL' ? 'red' : threatLevel === 'ELEVATED' ? 'orange' : 'cyan';
  const glowColor = threatLevel === 'CRITICAL' ? 'rgba(239, 68, 68, 0.4)' : threatLevel === 'ELEVATED' ? 'rgba(249, 115, 22, 0.4)' : 'rgba(34, 211, 238, 0.4)';

  return (
    <div className="relative group cursor-pointer pointer-events-auto transition-all duration-1000 scale-110" onClick={onClick}>
      {/* Background Atmosphere */}
      <div className={`absolute inset-[-150px] rounded-full blur-[160px] transition-all duration-1000 ${
        colorClass === 'red' ? 'bg-red-500/20' : colorClass === 'orange' ? 'bg-orange-500/20' : 'bg-cyan-500/20'
      } ${isSpeaking ? 'opacity-60 scale-125' : isListening ? 'opacity-40 scale-110' : 'opacity-10 scale-100'}`} />

      <div className="relative w-96 h-96 flex items-center justify-center">
        {/* Kinetic Rings */}
        <div className={`absolute inset-0 border-[0.5px] border-${colorClass}-500/10 rounded-full animate-[spin_60s_linear_infinite]`} />
        <div className={`absolute inset-4 border-[1px] border-${colorClass}-500/20 rounded-full animate-[spin_25s_reverse_linear_infinite]`} />
        <div className={`absolute inset-10 border-t-2 border-b-2 border-${colorClass}-400/40 rounded-full animate-[spin_8s_linear_infinite] shadow-[0_0_20px_rgba(34,211,238,0.1)]`} />
        
        {/* Core Geometry */}
        <div className={`relative w-56 h-56 rounded-full flex items-center justify-center border-[3px] transition-all duration-700 overflow-hidden ${
          status === AppStatus.IDLE ? 'border-slate-800 bg-slate-950/90' : `border-${colorClass}-400 bg-slate-950/60 shadow-[0_0_120px_${glowColor}]`
        }`}>
          {/* Arc Reactor Main Unit */}
          <div className={`w-36 h-36 rounded-full transition-all duration-500 relative flex items-center justify-center ${
            status === AppStatus.IDLE ? 'bg-slate-900' : 
            colorClass === 'red' ? 'bg-red-500' :
            colorClass === 'orange' ? 'bg-orange-500' :
            'bg-cyan-400'
          } ${isSpeaking ? 'scale-110 brightness-125' : isListening ? 'scale-105' : 'scale-100'} ${isInitializing ? 'animate-pulse' : ''}`}>
            
            {/* Inner Core Patterns */}
            <div className="absolute inset-4 border-2 border-white/20 rounded-full opacity-40 animate-ping" style={{ animationDuration: '3s' }} />
            <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_40%,rgba(0,0,0,0.6)_100%)] rounded-full" />
            
            {/* Scanning Effect Overlay */}
            {isAnalysing && (
                <div className="absolute inset-0 overflow-hidden rounded-full">
                    <div className="absolute top-0 left-0 w-full h-1 bg-white/60 animate-[scan_0.5s_linear_infinite] z-20" />
                </div>
            )}

            {/* Center Core Dot */}
            <div className={`w-4 h-4 bg-white rounded-full shadow-[0_0_30px_#fff] ${isAnalysing ? 'scale-150 animate-ping' : 'animate-pulse'}`} />
          </div>

          {/* Hexagonal Overlay */}
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] pointer-events-none" />
          
          {/* Glass Reflection */}
          <div className="absolute top-[-20%] left-[-20%] w-[150%] h-[150%] bg-gradient-to-br from-white/10 to-transparent rotate-12 pointer-events-none" />
        </div>
      </div>

      {/* Status Label */}
      <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[500px] text-center pointer-events-none">
          <p className={`text-[13px] font-black tracking-[1.2em] uppercase transition-all duration-500 ${
            status === AppStatus.IDLE ? 'text-slate-800' : `text-${colorClass}-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]`
          }`}>
            {status === AppStatus.IDLE ? 'System_Cold' : isSpeaking ? 'Transmitting' : isListening ? (isAnalysing ? 'Neural_Scanning' : 'Awaiting_Order') : 'Rebooting'}
          </p>
      </div>

      <style>{`
        @keyframes scan {
          from { top: -10%; }
          to { top: 110%; }
        }
      `}</style>
    </div>
  );
};

export default JarvisCore;
