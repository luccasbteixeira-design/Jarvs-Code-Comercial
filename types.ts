
export enum AppStatus {
  IDLE = 'IDLE',
  INITIALIZING = 'INITIALIZING',
  LISTENING = 'LISTENING',
  THINKING = 'THINKING',
  SPEAKING = 'SPEAKING',
  ERROR = 'ERROR'
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface TranscriptionEntry {
  role: 'user' | 'jarvis';
  text: string;
  timestamp: number;
  sources?: GroundingSource[];
}

export interface SystemState {
  cpuUsage: number;
  memoryUsage: number;
  threatLevel: 'MINIMAL' | 'CAUTION' | 'ELEVATED' | 'CRITICAL';
  activeModules: string[];
  lastAction?: string;
  visionResolution?: string;
  uplinkSpeed?: string;
  isAnalysingFrame?: boolean;
  framesProcessed?: number;
}
