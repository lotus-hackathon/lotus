import type { ConfidenceLevel } from "./inference";

/**
 * The enriched response shape returned from the chat API.
 * Contains display text, speech-optimized text, and grounding metadata.
 */
export interface EnrichedResponse {
  displayText: string;
  speechText: string;
  confidence: ConfidenceLevel;
  basedOnMemories: number[];
  reasoningNote: string;
}

/**
 * Parse the structured JSON response from OpenAI into an EnrichedResponse.
 * Falls back gracefully if the response is plain text instead of JSON.
 */
export function parseModelResponse(
  raw: string,
  fallbackConfidence: ConfidenceLevel,
  fallbackMemoryAges: number[]
): EnrichedResponse {
  try {
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;

    const answer = typeof parsed.answer === "string" ? parsed.answer : raw;
    const confidence = isConfidenceLevel(parsed.confidence) ? parsed.confidence : fallbackConfidence;
    const basedOnMemories = Array.isArray(parsed.basedOnMemories)
      ? (parsed.basedOnMemories.filter((x): x is number => typeof x === "number"))
      : fallbackMemoryAges;
    const reasoningNote = typeof parsed.reasoningNote === "string"
      ? parsed.reasoningNote
      : buildDefaultReasoningNote(confidence, basedOnMemories);

    return {
      displayText: answer,
      speechText: toSpeechText(answer),
      confidence,
      basedOnMemories,
      reasoningNote,
    };
  } catch {
    return {
      displayText: raw,
      speechText: toSpeechText(raw),
      confidence: fallbackConfidence,
      basedOnMemories: fallbackMemoryAges,
      reasoningNote: buildDefaultReasoningNote(fallbackConfidence, fallbackMemoryAges),
    };
  }
}

function isConfidenceLevel(v: unknown): v is ConfidenceLevel {
  return v === "high" || v === "medium" || v === "inferred";
}

function buildDefaultReasoningNote(confidence: ConfidenceLevel, ages: number[]): string {
  if (confidence === "high" && ages.length > 0) {
    return `Grounded in memories from ages ${ages.join(", ")}.`;
  }
  if (confidence === "medium" && ages.length > 0) {
    return `Partially grounded in memories from ages ${ages.join(", ")}; some context inferred from personality patterns.`;
  }
  return "Inferred from personality traits and life-stage patterns — no direct memory match.";
}

/**
 * Build an EnrichedResponse for a safety-redirected reply (fallback when AI generation fails).
 */
export function buildSafetyResponse(
  redirectText: string,
  category: string
): EnrichedResponse {
  return {
    displayText: redirectText,
    speechText: toSpeechText(redirectText),
    confidence: "high",
    basedOnMemories: [],
    reasoningNote: `Gentle in-character redirect (${category.replace(/_/g, " ")}).`,
  };
}

/**
 * Transform display text into a speech-friendly version:
 * - Shorter sentences for natural pacing
 * - Replace written constructs with spoken equivalents
 * - Preserve emotional tone
 */
export function toSpeechText(text: string): string {
  let speech = text;

  // Expand common abbreviations
  speech = speech.replace(/\bI'm\b/g, "I am");
  speech = speech.replace(/\bdon't\b/g, "do not");
  speech = speech.replace(/\bcan't\b/g, "cannot");
  speech = speech.replace(/\bwon't\b/g, "will not");
  speech = speech.replace(/\bdidn't\b/g, "did not");
  speech = speech.replace(/\bwasn't\b/g, "was not");
  speech = speech.replace(/\bisn't\b/g, "is not");
  speech = speech.replace(/\bwouldn't\b/g, "would not");
  speech = speech.replace(/\bcouldn't\b/g, "could not");
  speech = speech.replace(/\bshouldn't\b/g, "should not");
  speech = speech.replace(/\bI've\b/g, "I have");
  speech = speech.replace(/\bI'd\b/g, "I would");
  speech = speech.replace(/\bI'll\b/g, "I will");
  speech = speech.replace(/\bwe're\b/g, "we are");
  speech = speech.replace(/\bthey're\b/g, "they are");
  speech = speech.replace(/\bthat's\b/g, "that is");
  speech = speech.replace(/\bthere's\b/g, "there is");
  speech = speech.replace(/\bwhat's\b/g, "what is");

  // Replace em-dashes with pauses (commas)
  speech = speech.replace(/\s*—\s*/g, ", ");
  speech = speech.replace(/\s*–\s*/g, ", ");

  // Replace parenthetical asides with commas for natural speech
  speech = speech.replace(/\s*\(([^)]+)\)\s*/g, ", $1, ");

  // Remove quotation marks (they don't translate to speech)
  speech = speech.replace(/[""]/g, "");
  speech = speech.replace(/['']/g, "'");

  // Break very long sentences (> 150 chars) at conjunctions for breathing room
  speech = speech.replace(/([.?!])\s+/g, "$1 ... ");

  // Clean up extra whitespace
  speech = speech.replace(/\s{2,}/g, " ").trim();

  return speech;
}
