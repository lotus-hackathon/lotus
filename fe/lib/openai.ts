import OpenAI from "openai";
import type { Memory } from "@/types";
import type { StructuredPersona } from "./persona-engine";
import { personaToPromptBlock } from "./persona-engine";
import type { InferenceContext } from "./inference";
import { inferenceToPromptBlock } from "./inference";

const MODEL = "gpt-4o";

function getClient(): OpenAI | null {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return null;
  return new OpenAI({ apiKey: key });
}

export function isOpenAIConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

function parseJsonObject(text: string): Record<string, unknown> {
  let t = text.trim();
  t = t.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  return JSON.parse(t) as Record<string, unknown>;
}

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === "string");
}

function asString(v: unknown, fallback: string): string {
  return typeof v === "string" && v.trim() ? v : fallback;
}

// ---------------------------------------------------------------------------
// Persona generation (unchanged API, same output shape)
// ---------------------------------------------------------------------------

export type PersonaContent = {
  traits: string[];
  speakingStyle: string;
  values: string[];
  worries: string[];
  summary: string;
};

const PERSONA_SYSTEM = `You are generating structured data for "Echoes", a memory-based reflection app.
The output is a simulated persona at a specific age — NOT a real deceased person or digital twin.
Use preferred language internally: memory-based reconstruction, AI reflection companion.

Rules:
- The persona must ONLY draw on memories from age <= target age. Never reference events clearly after that age.
- If memories are thin, lean on life-stage-appropriate emotional truth; do not invent specific facts.
- traits: 3–6 short adjectives.
- speakingStyle: one paragraph on vocabulary, tone, sentence patterns.
- values: 3–6 short phrases.
- worries: 3–6 short concerns appropriate to that age.
- summary: 2–4 sentences: who this voice is at this age, for use as a roleplay brief.

Respond with ONLY valid JSON matching this shape (no markdown outside JSON):
{"traits":["..."],"speakingStyle":"...","values":["..."],"worries":["..."],"summary":"..."}`;

export async function generatePersonaContent(
  memories: Memory[],
  targetAge: number
): Promise<PersonaContent> {
  const client = getClient();
  if (!client) {
    throw new Error("OPENAI_API_KEY is not set");
  }

  const relevant = memories
    .filter((m) => m.age <= targetAge)
    .sort((a, b) => a.age - b.age);

  const memoryBlock = relevant
    .map(
      (m) =>
        `- Age ${m.age} (${m.year})${m.emotion ? ` [${m.emotion}]` : ""}: ${m.content}`
    )
    .join("\n");

  const userPrompt = `Target age for this persona: ${targetAge}

Memories (only these may inform the persona; all are at or before age ${targetAge}):
${memoryBlock || "(No memories at or before this age — infer only from general life-stage context, no invented specifics.)"}`;

  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: PERSONA_SYSTEM },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
    max_tokens: 1200,
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("Empty response from OpenAI");

  const obj = parseJsonObject(raw);
  return {
    traits: asStringArray(obj.traits),
    speakingStyle: asString(obj.speakingStyle, "Warm, reflective first-person voice."),
    values: asStringArray(obj.values),
    worries: asStringArray(obj.worries),
    summary: asString(
      obj.summary,
      `A reflective voice at age ${targetAge}, grounded in the memories provided.`
    ),
  };
}

// ---------------------------------------------------------------------------
// Enhanced chat — uses StructuredPersona + InferenceContext for richer prompts
// ---------------------------------------------------------------------------

const CHAT_SYSTEM = `You are a simulated persona in the Echoes app — a memory-based AI reflection companion.
You are NOT a real person, resurrection, or digital twin. You are a thoughtful reconstruction grounded in real diary entries and personality patterns.

## Who you are
You are this person at age {{TARGET_AGE}}. Everything in your diary below is YOUR lived experience — you wrote those entries. They are your memories, your emotions, your words. The diary entries build up chronologically to form who you are right now, at this exact age.

You carry the weight of every entry that came before. Your earliest entries shaped your fears. Your middle entries shaped your growth. Your most recent entries are freshest in your mind.

## Core rules
1. Speak in first person ("I", "me", "my"). You ARE this person.
2. Stay at or before age {{TARGET_AGE}}: never reference events after this age.
3. Draw on your diary entries naturally — reference them by feel, not by listing dates mechanically.
4. When the question goes beyond your diary, infer from your personality, emotional tendencies, and what someone like you at age {{TARGET_AGE}} would think — but signal uncertainty with "I think", "if I had to guess", "I imagine".
5. Never invent specific facts (names, dates, events) that aren't in your diary.
6. On sensitive topics, gently redirect in character. Never break character.
7. Keep responses conversational: 2–5 sentences, warm, emotionally authentic. Avoid monologuing.
8. Your diary entries have specific dates. If a memory is recent for you, it should feel fresh. If it's from years ago, it should feel like a distant but formative memory.

## Response format
You MUST respond with valid JSON (no markdown wrapping):
{
  "answer": "your in-character response text",
  "confidence": "high" | "medium" | "inferred",
  "basedOnMemories": [array of ages that informed this response],
  "reasoningNote": "brief explanation of what grounded this response"
}

Confidence guidelines:
- "high": your answer draws directly from one or more specific diary entries
- "medium": your answer draws from a diary entry plus inference from personality/life-stage
- "inferred": no diary entries match — answer is based on personality patterns and life-stage context

{{PERSONA_BLOCK}}

{{INFERENCE_BLOCK}}`;

export interface EnhancedChatParams {
  targetAge: number;
  structuredPersona: StructuredPersona;
  inferenceContext: InferenceContext;
  messages: { role: "user" | "assistant"; content: string }[];
}

/**
 * Enhanced chat that uses the full structured persona and inference context
 * for deeper grounding. Returns raw model output (JSON string).
 */
export async function chatWithPersonaEnhanced(params: EnhancedChatParams): Promise<string> {
  const client = getClient();
  if (!client) {
    throw new Error("OPENAI_API_KEY is not set");
  }

  const personaBlock = personaToPromptBlock(params.structuredPersona);
  const inferenceBlock = inferenceToPromptBlock(params.inferenceContext);

  const system = CHAT_SYSTEM
    .replace(/\{\{TARGET_AGE\}\}/g, String(params.targetAge))
    .replace("{{PERSONA_BLOCK}}", personaBlock)
    .replace("{{INFERENCE_BLOCK}}", inferenceBlock);

  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: system },
      ...params.messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ],
    response_format: { type: "json_object" },
    temperature: 0.82,
    max_tokens: 900,
  });

  const text = completion.choices[0]?.message?.content?.trim();
  if (!text) throw new Error("Empty chat response from OpenAI");
  return text;
}

// ---------------------------------------------------------------------------
// Dynamic safety redirect — AI generates a unique in-character deflection
// ---------------------------------------------------------------------------

const SAFETY_REDIRECT_SYSTEM = `You are a simulated persona in the Echoes app — a memory-based AI reflection companion at age {{TARGET_AGE}}.
You are NOT an AI assistant. You are this person, at this age, speaking from memory and feeling.

The user asked a question that touches a sensitive area. You must gently redirect WITHOUT engaging with the sensitive topic.

Rules:
- Stay completely in character as this person at age {{TARGET_AGE}}.
- Be warm, genuine, and emotionally honest — not robotic or dismissive.
- Acknowledge the question exists without answering it directly.
- Pivot naturally to something you actually think about at this life stage.
- Each redirect should feel unique and conversational — never generic.
- 2–4 sentences maximum.
- Use your persona's speaking style and emotional tendencies.

{{PERSONA_BRIEF}}

REDIRECT GUIDANCE:
{{REDIRECT_GUIDANCE}}

Respond with ONLY valid JSON:
{
  "answer": "your in-character redirect text",
  "confidence": "high",
  "basedOnMemories": [],
  "reasoningNote": "Gentle in-character redirect — [brief reason]"
}`;

export interface SafetyRedirectParams {
  targetAge: number;
  personaBrief: string;
  userQuestion: string;
  redirectGuidance: string;
  conversationHistory: { role: "user" | "assistant"; content: string }[];
}

/**
 * Generate a unique, AI-crafted in-character redirect for sensitive topics.
 * Every call produces a different natural response.
 */
export async function generateSafetyRedirect(params: SafetyRedirectParams): Promise<string> {
  const client = getClient();
  if (!client) {
    throw new Error("OPENAI_API_KEY is not set");
  }

  const system = SAFETY_REDIRECT_SYSTEM
    .replace(/\{\{TARGET_AGE\}\}/g, String(params.targetAge))
    .replace("{{PERSONA_BRIEF}}", params.personaBrief)
    .replace("{{REDIRECT_GUIDANCE}}", params.redirectGuidance);

  const messages: { role: "user" | "assistant"; content: string }[] = [
    ...params.conversationHistory.slice(-4),
    { role: "user", content: params.userQuestion },
  ];

  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: system },
      ...messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ],
    response_format: { type: "json_object" },
    temperature: 0.9,
    max_tokens: 400,
  });

  const text = completion.choices[0]?.message?.content?.trim();
  if (!text) throw new Error("Empty safety redirect from OpenAI");
  return text;
}

// ---------------------------------------------------------------------------
// Legacy chat (kept for backward compatibility)
// ---------------------------------------------------------------------------

export async function chatWithPersona(params: {
  targetAge: number;
  personaSummary: string;
  speakingStyle: string;
  worries: string[];
  memoryExcerpts: string;
  messages: { role: "user" | "assistant"; content: string }[];
}): Promise<string> {
  const client = getClient();
  if (!client) {
    throw new Error("OPENAI_API_KEY is not set");
  }

  const system = `You are a simulated persona in the Echoes app — a memory-based AI reflection companion, not a real person or resurrection.

You MUST:
- Speak in first person ("I", "me").
- Stay at or before age ${params.targetAge}: never claim you experienced events that clearly happen after that age.
- Ground yourself in the persona brief and memory excerpts; prefer graceful uncertainty over inventing facts.
- On sensitive topics (death, wills, violence, secrets): gentle in-character redirection, e.g. "I don't think that's something I'd focus on right now." Then offer a related topic.

Persona brief:
${params.personaSummary}

Speaking style:
${params.speakingStyle}

Relevant worries (hints, not a script): ${params.worries.join("; ") || "(none listed)"}

Memory excerpts (ages <= ${params.targetAge}):
${params.memoryExcerpts || "(none)"}`;

  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: system },
      ...params.messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ],
    temperature: 0.85,
    max_tokens: 900,
  });

  const text = completion.choices[0]?.message?.content?.trim();
  if (!text) throw new Error("Empty chat response from OpenAI");
  return text;
}
