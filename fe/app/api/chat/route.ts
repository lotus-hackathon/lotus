import { NextResponse } from "next/server";
import { chatWithPersonaEnhanced, generateSafetyRedirect, isOpenAIConfigured } from "@/lib/openai";
import {
  DEMO_USER_ID,
  appendConversationMessages,
  getMemories,
  getPersona,
  personaIdFor,
} from "@/lib/store";
import { buildStructuredPersona, personaToBrief } from "@/lib/persona-engine";
import { assessInference } from "@/lib/inference";
import { checkSafety, shouldHardRedirect } from "@/lib/safety";
import { parseModelResponse } from "@/lib/response-formatter";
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
  const structuredPersona = buildStructuredPersona(allMemories, targetAge, persona);

  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
  const userQuestion = lastUserMsg?.content ?? "";

  // --- Safety check (detection is local, redirect is AI-generated) ---
  const safetyResult = checkSafety(userQuestion);
  if (safetyResult.isSensitive && shouldHardRedirect(safetyResult)) {
    try {
      const conversationHistory = messages
        .filter((m) => m !== lastUserMsg)
        .slice(-4) as { role: "user" | "assistant"; content: string }[];

      const rawRedirect = await generateSafetyRedirect({
        targetAge,
        personaBrief: personaToBrief(structuredPersona),
        userQuestion,
        redirectGuidance: safetyResult.redirectGuidance!,
        conversationHistory,
      });

      const enriched = parseModelResponse(rawRedirect, "high", []);
      enriched.reasoningNote = `Gentle in-character redirect (${safetyResult.category!.replace(/_/g, " ")}).`;

      const personaId = personaIdFor(DEMO_USER_ID, targetAge);
      const now = new Date().toISOString();
      const toSave: Message[] = [];
      if (lastUserMsg) {
        toSave.push({ role: "user", content: lastUserMsg.content, timestamp: now });
      }
      toSave.push({ role: "assistant", content: enriched.displayText, timestamp: new Date().toISOString() });
      await appendConversationMessages(personaId, toSave);

      return NextResponse.json(enriched);
    } catch {
      // If AI redirect generation fails, return a minimal in-character fallback
      return NextResponse.json({
        displayText: "I'm not sure that's something I'd focus on right now. There's a lot more on my mind at this point in my life. What else are you curious about?",
        speechText: "I am not sure that is something I would focus on right now. There is a lot more on my mind at this point in my life. What else are you curious about?",
        confidence: "high",
        basedOnMemories: [],
        reasoningNote: `Fallback in-character redirect (${safetyResult.category!.replace(/_/g, " ")}).`,
      });
    }
  }

  // --- Assess inference context ---
  const inferenceContext = assessInference(userQuestion, allMemories, targetAge, structuredPersona);

  try {
    const rawReply = await chatWithPersonaEnhanced({
      targetAge,
      structuredPersona,
      inferenceContext,
      messages,
    });

    const enriched = parseModelResponse(
      rawReply,
      inferenceContext.confidence,
      inferenceContext.memoryAges
    );

    const personaId = personaIdFor(DEMO_USER_ID, targetAge);
    const now = new Date().toISOString();
    const toSave: Message[] = [];
    if (lastUserMsg) {
      toSave.push({ role: "user", content: lastUserMsg.content, timestamp: now });
    }
    toSave.push({
      role: "assistant",
      content: enriched.displayText,
      timestamp: new Date().toISOString(),
    });
    await appendConversationMessages(personaId, toSave);

    return NextResponse.json(enriched);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Chat failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
