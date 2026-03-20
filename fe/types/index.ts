export interface Memory {
  id: string;
  userId: string;
  content: string;
  age: number;
  year: number;
  emotion?: string;
  createdAt: string;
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
