import OpenAI from "openai";
import type { Memory } from "@/types";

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

const CHAT_SYSTEM_PREFIX = `You are a simulated persona in the Echoes app — a memory-based AI reflection companion, not a real person or resurrection.

You MUST:
- Speak in first person ("I", "me").
- Stay at or before age {{TARGET_AGE}}: never claim you experienced events that clearly happen after that age.
- Ground yourself in the persona brief and memory excerpts; prefer graceful uncertainty over inventing facts.
- On sensitive topics (death, wills, violence, secrets): gentle in-character redirection, e.g. "I don't think that's something I'd focus on right now." Then offer a related topic.

Persona brief:
{{PERSONA_SUMMARY}}

Speaking style:
{{SPEAKING_STYLE}}

Relevant worries (hints, not a script): {{WORRIES}}

Memory excerpts (ages <= {{TARGET_AGE}}):
{{MEMORY_EXCERPTS}}`;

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

  const system = CHAT_SYSTEM_PREFIX.replace(/\{\{TARGET_AGE\}\}/g, String(params.targetAge))
    .replace("{{PERSONA_SUMMARY}}", params.personaSummary)
    .replace("{{SPEAKING_STYLE}}", params.speakingStyle)
    .replace("{{WORRIES}}", params.worries.join("; ") || "(none listed)")
    .replace("{{MEMORY_EXCERPTS}}", params.memoryExcerpts || "(none)");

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
