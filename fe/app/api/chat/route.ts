import { NextResponse } from "next/server";
import { chatWithPersona, isOpenAIConfigured } from "@/lib/openai";
import {
  DEMO_USER_ID,
  appendConversationMessages,
  getMemories,
  getPersona,
  personaIdFor,
} from "@/lib/store";
import type { Message } from "@/types";

type ChatBody = {
  targetAge?: number;
  messages?: { role: string; content: string }[];
};

export async function POST(request: Request) {
  if (!isOpenAIConfigured()) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured" },
      { status: 503 }
    );
  }

  let body: ChatBody;
  try {
    body = (await request.json()) as ChatBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const targetAge = body.targetAge;
  if (typeof targetAge !== "number" || !Number.isFinite(targetAge)) {
    return NextResponse.json({ error: "targetAge required" }, { status: 400 });
  }

  const rawMessages = body.messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return NextResponse.json({ error: "messages required" }, { status: 400 });
  }

  const messages: { role: "user" | "assistant"; content: string }[] = [];
  for (const m of rawMessages) {
    if (
      (m.role !== "user" && m.role !== "assistant") ||
      typeof m.content !== "string"
    ) {
      return NextResponse.json({ error: "invalid message shape" }, { status: 400 });
    }
    messages.push({ role: m.role, content: m.content });
  }

  const persona = await getPersona(DEMO_USER_ID, targetAge);
  if (!persona) {
    return NextResponse.json(
      { error: "No persona for this age — generate one on the Persona page first." },
      { status: 400 }
    );
  }

  const allMemories = await getMemories(DEMO_USER_ID);
  const relevant = allMemories.filter((m) => m.age <= targetAge);
  const memoryExcerpts = relevant
    .map((m) => `[Age ${m.age}] ${m.content}`)
    .join("\n\n")
    .slice(0, 8000);

  try {
    const reply = await chatWithPersona({
      targetAge,
      personaSummary: persona.summary,
      speakingStyle: persona.speakingStyle,
      worries: persona.worries,
      memoryExcerpts,
      messages,
    });

    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const personaId = personaIdFor(DEMO_USER_ID, targetAge);
    const now = new Date().toISOString();
    const toSave: Message[] = [];
    if (lastUser) {
      toSave.push({
        role: "user",
        content: lastUser.content,
        timestamp: now,
      });
    }
    toSave.push({
      role: "assistant",
      content: reply,
      timestamp: new Date().toISOString(),
    });
    await appendConversationMessages(personaId, toSave);

    return NextResponse.json({ content: reply });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Chat failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
