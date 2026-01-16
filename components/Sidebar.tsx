
import React, { useEffect, useRef, useState } from 'react';
import { TranscriptionEntry } from '../types';

interface SidebarProps {
  history: TranscriptionEntry[];
  current: { user: string; jarvis: string };
}

const Sidebar: React.FC<SidebarProps> = ({ history, current }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'log' | 'terminal'>('log');

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, current, activeTab]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const renderText = (text: string) => {
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const content = part.replace(/```(?:\w+)?\n?|```/g, '').trim();
        const language = part.match(/```(\w+)/)?.[1] || 'DATA';
        return (
          <div key={i} className="my-4 bg-black/60 border border-cyan-500/30 rounded-lg overflow-hidden font-mono shadow-xl group/code">
            <div className="bg-cyan-500/10 px-3 py-1 border-b border-cyan-500/20 flex justify-between items-center">
              <span className="text-[7px] font-black text-cyan-400 uppercase tracking-widest">{language}_PACKET</span>
              <button 
                onClick={() => copyToClipboard(content)}
                className="text-[8px] font-bold text-cyan-400 hover:text-white uppercase px-2 py-0.5 rounded bg-cyan-500/5 border border-cyan-500/30"
              >
                [Copy]
              </button>
            </div>
            <pre className="p-4 text-[10px] text-cyan-100 whitespace-pre-wrap leading-relaxed select-all custom-scrollbar overflow-x-auto">{content}</pre>
          </div>
        );
      }
      return <span key={i} className="whitespace-pre-wrap">{part}</span>;
    });
  };

  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const extracts = history.filter(h => h.role === 'jarvis' && h.text.includes('```'));

  return (
    <div className="fixed top-0 left-0 h-full w-[450px] bg-slate-950/95 border-r border-cyan-500/20 backdrop-blur-3xl z-40 transform -translate-x-[calc(100%-32px)] hover:translate-x-0 transition-all duration-700 p-0 flex flex-col font-orbitron shadow-[30px_0_70px_rgba(0,0,0,0.8)]">
      
      <div className="flex border-b border-cyan-500/10 bg-black/40">
        <button 
          onClick={() => setActiveTab('log')}
          className={`flex-1 py-4 text-[9px] font-black tracking-[0.3em] uppercase transition-all ${activeTab === 'log' ? 'bg-cyan-500/10 text-cyan-400 border-b-2 border-cyan-500' : 'text-white/20 hover:text-white/40'}`}
        >
          Neural_Logs
        </button>
        <button 
          onClick={() => setActiveTab('terminal')}
          className={`flex-1 py-4 text-[9px] font-black tracking-[0.3em] uppercase transition-all relative ${activeTab === 'terminal' ? 'bg-cyan-500/10 text-cyan-400 border-b-2 border-cyan-500' : 'text-white/20 hover:text-white/40'}`}
        >
          Data_Terminal
          {extracts.length > 0 && <span className="absolute top-2 right-4 w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse" />}
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.03),transparent)]">
        {activeTab === 'log' ? (
          <>
            {history.map((entry, idx) => (
              <div key={idx} className={`group space-y-2 border-l-2 pl-4 py-1 transition-all duration-300 ${entry.role === 'user' ? 'border-blue-500/20' : 'border-cyan-500/40 bg-cyan-500/5'}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-[8px] font-black uppercase tracking-widest ${entry.role === 'user' ? 'text-blue-400' : 'text-cyan-400'}`}>
                    {entry.role === 'user' ? 'Sir_User' : 'J.A.R.V.I.S.'}
                  </span>
                  <span className="text-[6px] text-white/10 font-mono">{formatTime(entry.timestamp)}</span>
                </div>
                <div className={`text-[11px] leading-relaxed tracking-wide ${entry.role === 'user' ? 'text-slate-400 font-light' : 'text-cyan-50 font-medium'}`}>
                  {renderText(entry.text)}
                </div>
                {entry.sources && entry.sources.length > 0 && (
                  <div className="mt-4 pt-2 border-t border-cyan-500/10 space-y-1">
                    <span className="text-[7px] text-cyan-600 font-bold uppercase tracking-widest mb-1 block">External_Sources_Linked:</span>
                    {entry.sources.map((source, sIdx) => (
                      <a 
                        key={sIdx} 
                        href={source.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-[9px] text-cyan-400/60 hover:text-cyan-400 transition-colors group/link"
                      >
                        <div className="w-1 h-1 bg-cyan-500/40 group-hover/link:bg-cyan-500" />
                        <span className="truncate max-w-[300px] underline decoration-cyan-500/20">{source.title}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            
            {current.user && (
              <div className="space-y-2 border-l-2 border-blue-500/50 pl-4 py-1 animate-pulse">
                <span className="text-[8px] font-black uppercase tracking-widest text-blue-400 opacity-30 italic">Input_Capture...</span>
                <div className="text-[10px] text-slate-500 italic font-light">{current.user}</div>
              </div>
            )}
            
            {current.jarvis && (
              <div className="space-y-2 border-l-2 border-cyan-500/50 pl-4 py-1">
                <span className="text-[8px] font-black uppercase tracking-widest text-cyan-400 opacity-30 italic">Processing_Response...</span>
                <div className="text-[10px] text-cyan-200/60 font-medium">{renderText(current.jarvis)}</div>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-right duration-500">
            <h4 className="text-[8px] text-cyan-700 font-black tracking-[0.5em] uppercase border-b border-cyan-500/10 pb-4 flex items-center gap-2">
              <div className="w-1 h-1 bg-cyan-500 rounded-full" />
              Active_Extract_Buffer
            </h4>
            {extracts.length === 0 ? (
              <div className="h-64 flex items-center justify-center border border-dashed border-cyan-500/10 rounded">
                <span className="text-[8px] text-cyan-900 tracking-[0.4em] uppercase">No_Data_Extracted_Yet</span>
              </div>
            ) : (
              extracts.map((entry, idx) => (
                <div key={idx} className="space-y-2 border-b border-cyan-500/5 pb-8 last:border-0">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[6px] text-cyan-800 font-mono">{formatTime(entry.timestamp)}</span>
                  </div>
                  {renderText(entry.text.match(/```[\s\S]*?```/g)?.join('\n') || '')}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <div className="p-4 bg-black/40 border-t border-cyan-500/10 flex justify-between items-center">
        <span className="text-[6px] text-cyan-900 font-mono tracking-widest uppercase">MARK_XVIII_DATA_TERMINAL</span>
        <div className="flex gap-2">
          <div className="w-1 h-1 bg-cyan-500 rounded-full animate-ping" />
          <div className="w-1 h-1 bg-cyan-500 rounded-full" />
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 2px; height: 2px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(34, 211, 238, 0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(34, 211, 238, 0.3); }
      `}</style>
    </div>
  );
};

export default Sidebar;
