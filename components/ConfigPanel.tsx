
import React, { useState } from 'react';

interface ConfigPanelProps {
  currentPrompt: string;
  onSave: (prompt: string) => void;
  onClose: () => void;
}

const ConfigPanel: React.FC<ConfigPanelProps> = ({ currentPrompt, onSave, onClose }) => {
  const [prompt, setPrompt] = useState(currentPrompt);

  const presets = [
    { name: 'Omniscient Monolith', text: 'SISTEMA v12000.0 ATIVO. DIRETRIZ: Luccas Baron (Grupo Nobre). FOCO: Vendas High-Ticket, ROI, Storytelling e Check-mate financeiro. Tom cirúrgico e inabalável.' },
    { name: 'Sarcástico', text: 'Você é o J.A.R.V.I.S. Personalidade: Britânico, altamente sarcástico, faz piadas sobre a inteligência do Senhor, mas é eficiente.' },
    { name: 'Militar', text: 'Você é o J.A.R.V.I.S. Protocolo: Operação Tática. Respostas ultra-curtas, focadas em ameaças e eficiência máxima. Sem humor.' }
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 backdrop-blur-md bg-slate-950/60">
      <div className="w-full max-w-4xl bg-slate-900 border border-cyan-500/30 rounded-xl overflow-hidden shadow-[0_0_50px_rgba(34,211,238,0.15)] animate-in fade-in zoom-in duration-300">
        <div className="bg-cyan-500/10 p-4 border-b border-cyan-500/20 flex justify-between items-center">
          <h2 className="text-cyan-400 font-bold tracking-widest text-sm flex items-center gap-2">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
            MODIFICAÇÃO DE MATRIZ NEURAL
          </h2>
          <button onClick={onClose} className="text-cyan-700 hover:text-cyan-400 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] text-cyan-600 font-bold uppercase tracking-widest">Protocolos Disponíveis</label>
            <div className="flex gap-2 flex-wrap">
              {presets.map(p => (
                <button 
                  key={p.name}
                  onClick={() => setPrompt(p.text)}
                  className="px-4 py-2 bg-cyan-500/5 border border-cyan-500/20 text-cyan-500 text-[10px] hover:bg-cyan-500/20 hover:text-cyan-300 rounded transition-all font-bold tracking-tighter"
                >
                  {p.name.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] text-cyan-600 font-bold uppercase tracking-widest">Diretriz da Entidade (Deep Neural Input)</label>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full h-72 bg-slate-950 border border-cyan-500/20 rounded p-4 text-cyan-300 text-xs font-mono focus:outline-none focus:border-cyan-400/50 custom-scrollbar resize-none shadow-inner"
              placeholder="Inject neuro-persuasion patterns here..."
            />
          </div>

          <div className="flex gap-4 pt-2">
            <button 
              onClick={() => onSave(prompt)}
              className="flex-1 py-4 bg-cyan-500 text-slate-950 font-bold tracking-[0.2em] text-sm hover:bg-cyan-400 transition-all shadow-[0_0_20px_rgba(34,211,238,0.3)] rounded"
            >
              SINCRONIZAR OMNISCIENT MONOLITH
            </button>
            <button 
              onClick={onClose}
              className="px-8 py-4 border border-cyan-500/30 text-cyan-500 text-xs font-bold tracking-widest hover:bg-cyan-500/10 rounded"
            >
              CANCELAR
            </button>
          </div>
        </div>

        <div className="bg-slate-950 p-3 text-center border-t border-cyan-500/10">
          <span className="text-[9px] text-cyan-900 font-mono tracking-widest uppercase animate-pulse">
            Neural Matrix Synchronizing: Luccas Baron Entity Overwrite Active
          </span>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(34, 211, 238, 0.05); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(34, 211, 238, 0.2); }
      `}</style>
    </div>
  );
};

export default ConfigPanel;
