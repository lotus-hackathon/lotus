// MOCK: replace with real Supabase client
// Requires: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local

import type { Memory, Persona, Conversation } from "@/types";

export async function getMemories(_userId: string): Promise<Memory[]> {
  // MOCK: import from seed data
  const { seedMemories } = await import("@/data/seed-memories");
  return seedMemories;
}

export async function saveMemory(
  _memory: Omit<Memory, "id" | "createdAt">
): Promise<Memory> {
  // MOCK: return the memory with generated fields
  return {
    ..._memory,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  } as Memory;
}

export async function getPersona(
  _userId: string,
  _targetAge: number
): Promise<Persona | null> {
  // MOCK: no stored personas yet
  return null;
}

export async function savePersona(_persona: Persona): Promise<Persona> {
  // MOCK: pass through
  return _persona;
}

export async function getConversation(
  _personaId: string
): Promise<Conversation | null> {
  // MOCK: no stored conversations yet
  return null;
}
