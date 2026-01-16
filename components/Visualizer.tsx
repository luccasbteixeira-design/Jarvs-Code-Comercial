
import React, { useEffect, useRef } from 'react';
import { AppStatus } from '../types';

interface VisualizerProps {
  status: AppStatus;
  threatLevel: string;
}

const Visualizer: React.FC<VisualizerProps> = ({ status, threatLevel }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const bars = 80;
    const barWidth = 1.5;
    const spacing = 3;
    
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isListening = status === AppStatus.LISTENING;
      const isSpeaking = status === AppStatus.SPEAKING;
      const isActive = isListening || isSpeaking;
      
      const accentColor = threatLevel === 'CRITICAL' ? '#ef4444' : threatLevel === 'ELEVATED' ? '#f97316' : '#22d3ee';

      for (let i = 0; i < bars; i++) {
        // Altura baseada no estado
        let height = 2;
        if (isSpeaking) height = 5 + Math.random() * 40;
        else if (isListening) height = 2 + Math.random() * 12;
        else height = 1;
          
        const x = (i * (barWidth + spacing)) + (canvas.width - (bars * (barWidth + spacing))) / 2;
        const y = (canvas.height - height) / 2;
        
        ctx.fillStyle = accentColor;
        ctx.globalAlpha = isActive ? 0.6 : 0.1;
        ctx.fillRect(x, y, barWidth, height);
        
        if (isActive && i % 4 === 0) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = accentColor;
        }
      }
      
      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [status, threatLevel]);

  return (
    <div className="h-16 w-full max-w-xl">
      <canvas 
        ref={canvasRef} 
        width={400} 
        height={80} 
        className="w-full h-full"
      />
    </div>
  );
};

export default Visualizer;
