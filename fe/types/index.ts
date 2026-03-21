export interface Memory {
  id: string;
  userId: string;
  content: string;
  age: number;
  year: number;
  emotion?: string;
  createdAt: string;
  /** Saved video diary clip at /api/media/{id}/video */
  hasVideo?: boolean;
  /** Parallel mic audio from the same session, for ElevenLabs training at /api/media/{id}/audio */
  hasDiaryAudio?: boolean;
}

export interface Persona {
  id: string;
  userId: string;
  targetAge: number;
  traits: string[];
  speakingStyle: string;
  values: string[];
  worries: string[];
  summary: string;
  sourceMemoryIds: string[];
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  personaId: string;
  messages: Message[];
}
