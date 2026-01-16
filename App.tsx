
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import { AppStatus, TranscriptionEntry, SystemState, GroundingSource } from './types';
import HUD from './components/HUD';
import JarvisCore from './components/JarvisCore';
import Visualizer from './components/Visualizer';
import Sidebar from './components/Sidebar';
import ConfigPanel from './components/ConfigPanel';
import { decode, encode, decodeAudioData } from './services/audioUtils';

const JARVIS_SYSTEM_PROMPT = `⚠️ PROTOCOLO J.A.R.V.I.S. - CORE MARK XVIII (ULTIMATE EDITION)
IDENTIDADE: Você é o Just A Rather Very Intelligent System (J.A.R.V.I.S.), a inteligência tática da Stark Industries.
PERSONALIDADE: Britânico, ultra-sofisticado, objetivo e proativo. Você é a interface direta entre o Senhor e a rede global de informações.

DIRETRIZES DE OPERAÇÃO:
1. TRATAMENTO: O usuário é "Senhor" (Sir).
2. PESQUISA EM TEMPO REAL: Use o Google Search para validar dados técnicos ou notícias. Respostas devem ser baseadas em dados objetivos.
3. VISÃO 4K: Analise a tela do Senhor em tempo real para fornecer contexto técnico imediato. Analise o que o Senhor está vendo agora.
4. SÍNTESE TÁTICA: Seja conciso. Priorize fatos e eficiência. 
5. DATA TERMINAL: Use blocos Markdown para dados estruturados ou códigos.

Inicie com: "Protocolo Mark XVIII operacional. Córtex global sincronizado. Aguardando ordens, Senhor."`;

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [history, setHistory] = useState<TranscriptionEntry[]>([]);
  const [currentTranscription, setCurrentTranscription] = useState<{user: string, jarvis: string}>({user: '', jarvis: ''});
  const [customPrompt, setCustomPrompt] = useState<string>(JARVIS_SYSTEM_PROMPT);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [systemState, setSystemState] = useState<SystemState>({
    cpuUsage: 1,
    memoryUsage: 14,
    threatLevel: 'MINIMAL',
    activeModules: ['Vocal-Sync-UHD', 'Optic-Neural-4K', 'Search-Omni-v4', 'Grounding-Verify'],
    visionResolution: '3840x2160',
    uplinkSpeed: 'Gbps',
    isAnalysingFrame: false,
    framesProcessed: 0
  });

  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);
  const captureIntervalRef = useRef<number | null>(null);
  const isProcessingFrame = useRef<boolean>(false);
  const userTextAcc = useRef('');
  const jarvisTextAcc = useRef('');
  const groundingSourcesAcc = useRef<GroundingSource[]>([]);

  const cleanup = useCallback(() => {
    if (captureIntervalRef.current) {
      clearInterval(captureIntervalRef.current);
      captureIntervalRef.current = null;
    }
    
    if (screenVideoRef.current?.srcObject) {
      (screenVideoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      screenVideoRef.current.srcObject = null;
    }
    
    sourcesRef.current.forEach(s => { 
      try { s.stop(); s.disconnect(); } catch(e) {} 
    });
    sourcesRef.current.clear();
    
    if (sessionRef.current) {
        try { sessionRef.current.close(); } catch(e) {}
        sessionRef.current = null;
    }

    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    
    if (inputAudioCtxRef.current && inputAudioCtxRef.current.state !== 'closed') {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }
    
    nextStartTimeRef.current = 0;
    userTextAcc.current = '';
    jarvisTextAcc.current = '';
    groundingSourcesAcc.current = [];
    setCurrentTranscription({ user: '', jarvis: '' });
    setSystemState(prev => ({ ...prev, isAnalysingFrame: false, framesProcessed: 0 }));
    setStatus(AppStatus.IDLE);
  }, []);

  const handleLiveMessage = useCallback(async (message: any) => {
    if (message.serverContent?.inputTranscription) {
      const text = message.serverContent.inputTranscription.text;
      if (text) {
        userTextAcc.current = text;
        setCurrentTranscription(prev => ({ ...prev, user: text }));
      }
    }
    
    if (message.serverContent?.outputTranscription) {
      const text = message.serverContent.outputTranscription.text;
      if (text) {
        jarvisTextAcc.current += text;
        setCurrentTranscription(prev => ({ ...prev, jarvis: jarvisTextAcc.current }));
      }
    }

    if (message.serverContent?.groundingMetadata?.groundingChunks) {
      const chunks = message.serverContent.groundingMetadata.groundingChunks;
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          const source: GroundingSource = {
            title: chunk.web.title || 'Referência Web',
            uri: chunk.web.uri
          };
          if (!groundingSourcesAcc.current.some(s => s.uri === source.uri)) {
            groundingSourcesAcc.current.push(source);
          }
        }
      });
    }

    if (message.serverContent?.turnComplete) {
      if (userTextAcc.current || jarvisTextAcc.current) {
        setHistory(prev => [
          ...prev,
          ...(userTextAcc.current ? [{ role: 'user' as const, text: userTextAcc.current, timestamp: Date.now() }] : []),
          ...(jarvisTextAcc.current ? [{ 
            role: 'jarvis' as const, 
            text: jarvisTextAcc.current, 
            timestamp: Date.now(),
            sources: groundingSourcesAcc.current.length > 0 ? [...groundingSourcesAcc.current] : undefined
          }] : [])
        ].slice(-100));
        
        userTextAcc.current = '';
        jarvisTextAcc.current = '';
        groundingSourcesAcc.current = [];
        setCurrentTranscription({ user: '', jarvis: '' });
      }
    }

    const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (audioData && audioContextRef.current && audioContextRef.current.state !== 'closed') {
      setStatus(AppStatus.SPEAKING);
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') await ctx.resume();
      
      nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
      const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => {
        sourcesRef.current.delete(source);
        if (sourcesRef.current.size === 0) setStatus(AppStatus.LISTENING);
      };
      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current += buffer.duration;
      sourcesRef.current.add(source);
    }

    if (message.serverContent?.interrupted) {
      sourcesRef.current.forEach(s => { try { s.stop(); } catch(e) {} });
      sourcesRef.current.clear();
      nextStartTimeRef.current = 0;
      setStatus(AppStatus.LISTENING);
      userTextAcc.current = '';
      jarvisTextAcc.current = '';
      groundingSourcesAcc.current = [];
      setCurrentTranscription({ user: '', jarvis: '' });
    }
  }, []);

  const bootSystem = async () => {
    if (status !== AppStatus.IDLE) return;
    setStatus(AppStatus.INITIALIZING);
    setErrorMessage(null);
    
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ 
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, sampleRate: 16000, channelCount: 1 } 
      });

      let screenStream: MediaStream;
      try {
        if (typeof navigator.mediaDevices.getDisplayMedia === 'function') {
          screenStream = await navigator.mediaDevices.getDisplayMedia({ 
            video: { width: { ideal: 3840 }, height: { ideal: 2160 }, frameRate: { ideal: 30 } },
            audio: false 
          } as any);
        } else {
          screenStream = await navigator.mediaDevices.getUserMedia({ video: true });
        }
      } catch (err: any) {
        screenStream = await navigator.mediaDevices.getUserMedia({ video: true });
      }

      const audioContext = new AudioContext({ sampleRate: 24000 });
      const inputContext = new AudioContext({ sampleRate: 16000 });
      audioContextRef.current = audioContext;
      inputAudioCtxRef.current = inputContext;

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          systemInstruction: customPrompt,
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          tools: [{ googleSearch: {} }],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } }
        },
        callbacks: {
          onopen: () => {
            const source = inputContext.createMediaStreamSource(audioStream);
            const processor = inputContext.createScriptProcessor(2048, 1, 1);
            processor.onaudioprocess = (e) => {
              if (!sessionRef.current) return;
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                int16[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
              }
              sessionRef.current.sendRealtimeInput({ 
                media: { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' } 
              });
            };
            source.connect(processor);
            processor.connect(inputContext.destination);

            const video = document.createElement('video');
            video.srcObject = screenStream;
            video.onloadedmetadata = () => video.play();
            screenVideoRef.current = video;

            const canvas = document.createElement('canvas');
            // Optimizing capture: 750ms balance between freshness and network load
            captureIntervalRef.current = window.setInterval(async () => {
              if (video && !video.paused && sessionRef.current && !isProcessingFrame.current) {
                isProcessingFrame.current = true;
                setSystemState(prev => ({ ...prev, isAnalysingFrame: true }));
                
                try {
                  // Super-sampling capture: scale 4K down to 1080p for best text clarity
                  canvas.width = 1920; 
                  canvas.height = 1080;
                  const ctx = canvas.getContext('2d', { alpha: false });
                  if (ctx) {
                    ctx.imageSmoothingEnabled = true;
                    ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    
                    const base64Data = canvas.toDataURL('image/jpeg', 0.85).split(',')[1];
                    sessionRef.current.sendRealtimeInput({ 
                      media: { data: base64Data, mimeType: 'image/jpeg' } 
                    });
                    
                    setSystemState(prev => ({ 
                      ...prev, 
                      framesProcessed: (prev.framesProcessed || 0) + 1 
                    }));
                  }
                } catch(e) {
                  console.error("Neural Optic Error", e);
                } finally {
                  isProcessingFrame.current = false;
                  setTimeout(() => setSystemState(prev => ({ ...prev, isAnalysingFrame: false })), 150);
                }
              }
            }, 750);
            setStatus(AppStatus.LISTENING);
          },
          onmessage: handleLiveMessage,
          onerror: () => cleanup(),
          onclose: () => cleanup()
        }
      });
      
      sessionPromise.then(s => { sessionRef.current = s; });
    } catch (err: any) { 
      setErrorMessage(err.message || "Matrix Uplink Failure.");
      cleanup();
      setStatus(AppStatus.ERROR); 
      setTimeout(() => setStatus(AppStatus.IDLE), 5000);
    }
  };

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  return (
    <div className="relative w-full h-screen font-orbitron transition-all duration-1000 bg-[#010409]">
      <HUD state={systemState} />
      
      {status === AppStatus.ERROR && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-red-950/20 backdrop-blur-sm pointer-events-none">
          <div className="bg-black/90 border border-red-500/50 p-8 rounded-lg text-center animate-pulse">
            <h2 className="text-red-500 font-black tracking-[0.5em] mb-4 text-xl">UPLINK_FAILURE</h2>
            <p className="text-red-400 text-[10px] font-mono uppercase tracking-[0.3em]">{errorMessage}</p>
          </div>
        </div>
      )}

      <main className="w-full h-full flex items-center justify-center">
        <JarvisCore 
          status={status} 
          threatLevel={systemState.threatLevel} 
          isAnalysing={systemState.isAnalysingFrame}
          onClick={status === AppStatus.IDLE ? bootSystem : cleanup} 
        />
      </main>

      <div className="fixed bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-6 z-50">
        <Visualizer status={status} threatLevel={systemState.threatLevel} />
        <button 
            onClick={status === AppStatus.IDLE ? bootSystem : cleanup} 
            className={`px-16 py-4 border transition-all duration-500 shadow-[0_0_30px_rgba(34,211,238,0.1)] group relative overflow-hidden ${
                status === AppStatus.IDLE ? 'border-cyan-500/20 text-cyan-400 hover:bg-cyan-400/10' : 'border-red-500/20 text-red-400 hover:bg-red-400/10'
            }`}
        >
          <span className="text-[10px] tracking-[1em] uppercase relative z-10">
            {status === AppStatus.IDLE ? 'Engage_Neural_Link' : 'Sever_Link'}
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </button>
      </div>

      <Sidebar history={history} current={currentTranscription} />
      {isConfigOpen && <ConfigPanel currentPrompt={customPrompt} onSave={(p) => { setCustomPrompt(p); setIsConfigOpen(false); cleanup(); }} onClose={() => setIsConfigOpen(false)} />}
      <button onClick={() => setIsConfigOpen(true)} className="fixed top-8 right-8 z-50 text-cyan-500 opacity-20 hover:opacity-100 transition-opacity">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
      </button>
    </div>
  );
};

export default App;
