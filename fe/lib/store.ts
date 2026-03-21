import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { Conversation, Memory, Message, Persona } from "@/types";

export const DEMO_USER_ID = "demo-user";

type DbFile = {
  memories: Memory[];
  personas: Persona[];
  conversations: Conversation[];
};

function dbPath() {
  // Vercel's filesystem is read-only except for /tmp
  const base = process.env.VERCEL ? "/tmp" : path.join(process.cwd(), "data");
  return path.join(base, "db.json");
}

async function loadDb(): Promise<DbFile> {
  const file = dbPath();
  try {
    const raw = await readFile(file, "utf-8");
    const parsed = JSON.parse(raw) as Partial<DbFile>;
    return {
      memories: parsed.memories ?? [],
      personas: parsed.personas ?? [],
      conversations: parsed.conversations ?? [],
    };
  } catch (e: unknown) {
    const err = e as { code?: string };
    if (err.code !== "ENOENT") throw e;
    const { seedMemories } = await import("@/data/seed-memories");
    const initial: DbFile = {
      memories: [...seedMemories],
      personas: [],
      conversations: [],
    };
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
}

async function saveDb(db: DbFile): Promise<void> {
  const file = dbPath();
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(db, null, 2), "utf-8");
}

export async function getMemories(userId: string): Promise<Memory[]> {
  const db = await loadDb();
  return db.memories.filter((m) => m.userId === userId);
}

export async function saveMemory(
  memory: Omit<Memory, "id" | "createdAt">
): Promise<Memory> {
  const db = await loadDb();
  const full: Memory = {
    ...memory,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  db.memories.push(full);
  await saveDb(db);
  return full;
}

export function memoryUploadDir(memoryId: string) {
  const base = process.env.VERCEL ? "/tmp" : path.join(process.cwd(), "data");
  return path.join(base, "uploads", memoryId);
}

export async function getMemoryById(id: string): Promise<Memory | null> {
  const db = await loadDb();
  return db.memories.find((m) => m.id === id) ?? null;
}

/** Writes optional video/audio under data/uploads/{id}/ for voice + playback. */
export async function createMemoryWithUploads(
  base: Omit<Memory, "id" | "createdAt" | "hasVideo" | "hasDiaryAudio">,
  files: { video?: Buffer; audio?: Buffer }
): Promise<Memory> {
  const db = await loadDb();
  const id = crypto.randomUUID();
  const hasVideo = Boolean(files.video && files.video.length > 0);
  const hasDiaryAudio = Boolean(files.audio && files.audio.length > 0);

  if (hasVideo || hasDiaryAudio) {
    const dir = memoryUploadDir(id);
    await mkdir(dir, { recursive: true });
    if (hasVideo && files.video) {
      await writeFile(path.join(dir, "video.webm"), files.video);
    }
    if (hasDiaryAudio && files.audio) {
      await writeFile(path.join(dir, "audio.webm"), files.audio);
    }
  }

  const full: Memory = {
    ...base,
    id,
    createdAt: new Date().toISOString(),
    ...(hasVideo ? { hasVideo: true } : {}),
    ...(hasDiaryAudio ? { hasDiaryAudio: true } : {}),
  };
  db.memories.push(full);
  await saveDb(db);
  return full;
}

export function personaIdFor(userId: string, targetAge: number): string {
  return `${userId}::${targetAge}`;
}

export async function getPersona(
  userId: string,
  targetAge: number
): Promise<Persona | null> {
  const db = await loadDb();
  return (
    db.personas.find(
      (p) => p.userId === userId && p.targetAge === targetAge
    ) ?? null
  );
}

export async function savePersona(persona: Persona): Promise<Persona> {
  const db = await loadDb();
  const idx = db.personas.findIndex((p) => p.id === persona.id);
  if (idx >= 0) db.personas[idx] = persona;
  else db.personas.push(persona);
  await saveDb(db);
  return persona;
}

export async function getConversation(
  personaId: string
): Promise<Conversation | null> {
  const db = await loadDb();
  return db.conversations.find((c) => c.personaId === personaId) ?? null;
}

export async function upsertConversation(
  conversation: Conversation
): Promise<Conversation> {
  const db = await loadDb();
  const idx = db.conversations.findIndex((c) => c.id === conversation.id);
  if (idx >= 0) db.conversations[idx] = conversation;
  else db.conversations.push(conversation);
  await saveDb(db);
  return conversation;
}

export async function appendConversationMessages(
  personaId: string,
  toAppend: Message[]
): Promise<Conversation> {
  const db = await loadDb();
  let conv = db.conversations.find((c) => c.personaId === personaId);
  if (!conv) {
    conv = {
      id: crypto.randomUUID(),
      personaId,
      messages: [],
    };
    db.conversations.push(conv);
  }
  conv.messages.push(...toAppend);
  await saveDb(db);
  return conv;
}
