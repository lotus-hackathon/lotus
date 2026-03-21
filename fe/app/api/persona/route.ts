import { NextResponse } from "next/server";
import { isOpenAIConfigured, generatePersonaContent } from "@/lib/openai";
import {
  DEMO_USER_ID,
  getMemories,
  getPersona,
  personaIdFor,
  savePersona,
} from "@/lib/store";
import type { Persona } from "@/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ageRaw = searchParams.get("targetAge");
  const targetAge = ageRaw ? parseInt(ageRaw, 10) : NaN;
  if (!Number.isFinite(targetAge)) {
    return NextResponse.json({ error: "targetAge query required" }, { status: 400 });
  }
  const persona = await getPersona(DEMO_USER_ID, targetAge);
  if (!persona) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json(persona);
}

export async function POST(request: Request) {
  if (!isOpenAIConfigured()) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured" },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as { targetAge?: number };
    const targetAge = body.targetAge;
    if (typeof targetAge !== "number" || !Number.isFinite(targetAge)) {
      return NextResponse.json({ error: "targetAge required" }, { status: 400 });
    }

    const memories = await getMemories(DEMO_USER_ID);
    const relevant = memories.filter((m) => m.age <= targetAge);
    const content = await generatePersonaContent(memories, targetAge);

    const persona: Persona = {
      id: personaIdFor(DEMO_USER_ID, targetAge),
      userId: DEMO_USER_ID,
      targetAge,
      traits: content.traits,
      speakingStyle: content.speakingStyle,
      values: content.values,
      worries: content.worries,
      summary: content.summary,
      sourceMemoryIds: relevant.map((m) => m.id),
    };

    await savePersona(persona);
    return NextResponse.json(persona);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Persona generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
