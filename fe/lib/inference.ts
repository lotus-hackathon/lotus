import type { Memory } from "@/types";
import type { StructuredPersona } from "./persona-engine";

export type ConfidenceLevel = "high" | "medium" | "inferred";

export interface InferenceContext {
  relevantMemories: Memory[];
  nearbyMemories: Memory[];
  confidence: ConfidenceLevel;
  memoryAges: number[];
  inferenceHint: string;
}

const TOPIC_KEYWORDS: Record<string, string[]> = {
  career: ["job", "work", "career", "salary", "offer", "hired", "fired", "office", "boss", "promotion", "profession"],
  education: ["school", "college", "university", "study", "studying", "class", "major", "degree", "grade", "exam", "graduation"],
  family: ["family", "mom", "dad", "mother", "father", "parent", "brother", "sister", "sibling", "grandma", "grandpa", "uncle", "aunt", "cousin"],
  relationships: ["friend", "friendship", "love", "relationship", "partner", "dating", "girlfriend", "boyfriend", "marriage", "wedding"],
  identity: ["who am i", "identity", "self", "purpose", "meaning", "figure out", "discover", "become"],
  fear: ["afraid", "fear", "scared", "worry", "anxious", "anxiety", "nervous", "terrified", "panic"],
  dreams: ["dream", "hope", "wish", "aspire", "goal", "ambition", "imagine", "future", "want to be"],
  home: ["home", "town", "city", "move", "moving", "apartment", "house", "live", "neighborhood"],
  emotion: ["happy", "sad", "angry", "lonely", "peaceful", "excited", "frustrated", "overwhelmed", "grateful", "proud"],
  values: ["value", "believe", "important", "matter", "principle", "priority", "care about"],
};

function extractTopics(text: string): string[] {
  const lower = text.toLowerCase();
  const found: string[] = [];
  for (const [topic, keywords] of Object.entries(TOPIC_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      found.push(topic);
    }
  }
  return found;
}

function memoryMatchesTopics(memory: Memory, topics: string[]): boolean {
  if (topics.length === 0) return false;
  const memTopics = extractTopics(memory.content);
  return topics.some((t) => memTopics.includes(t));
}

/**
 * Given a user question and a set of memories, determine which memories
 * are directly relevant, which are nearby (useful for inference), and
 * what confidence level the response should carry.
 */
export function assessInference(
  question: string,
  allMemories: Memory[],
  targetAge: number,
  persona: StructuredPersona
): InferenceContext {
  const eligible = allMemories
    .filter((m) => m.age <= targetAge)
    .sort((a, b) => a.age - b.age);

  const questionTopics = extractTopics(question);

  const directMatches = eligible.filter((m) => memoryMatchesTopics(m, questionTopics));

  const nearbyAgeWindow = 5;
  const nearbyMatches = eligible.filter((m) => {
    if (directMatches.some((dm) => dm.id === m.id)) return false;
    return directMatches.some((dm) => Math.abs(m.age - dm.age) <= nearbyAgeWindow);
  });

  let confidence: ConfidenceLevel;
  let inferenceHint: string;

  if (directMatches.length >= 2) {
    confidence = "high";
    inferenceHint = `Multiple memories directly relate to this topic (ages ${directMatches.map((m) => m.age).join(", ")}).`;
  } else if (directMatches.length === 1) {
    confidence = "medium";
    inferenceHint = `One memory at age ${directMatches[0].age} relates directly. ${
      nearbyMatches.length > 0
        ? `Nearby memories at ages ${nearbyMatches.map((m) => m.age).join(", ")} provide additional context.`
        : "Use personality traits and life-stage patterns to fill gaps."
    }`;
  } else if (nearbyMatches.length > 0 || eligible.length > 0) {
    confidence = "inferred";
    const contextSources: string[] = [];
    if (persona.traits.length > 0) contextSources.push(`personality traits (${persona.traits.slice(0, 3).join(", ")})`);
    if (persona.worries.length > 0) contextSources.push(`worries (${persona.worries.slice(0, 2).join(", ")})`);
    if (persona.goals.length > 0) contextSources.push(`goals (${persona.goals.slice(0, 2).join(", ")})`);

    inferenceHint = `No memories directly address this topic. Infer from ${contextSources.join(", ")}, and general life-stage context for age ${targetAge}. Be transparent about uncertainty.`;
  } else {
    confidence = "inferred";
    inferenceHint = "No memories available at or before this age. Rely entirely on life-stage emotional truths. Explicitly signal uncertainty.";
  }

  const allRelevant = [...directMatches, ...nearbyMatches];

  return {
    relevantMemories: directMatches,
    nearbyMemories: nearbyMatches,
    confidence,
    memoryAges: allRelevant.map((m) => m.age),
    inferenceHint,
  };
}

/**
 * Format the inference context into a prompt block for the LLM.
 */
export function inferenceToPromptBlock(ctx: InferenceContext): string {
  const lines: string[] = [
    `## Response grounding`,
    `**Confidence level:** ${ctx.confidence}`,
    `**Grounding note:** ${ctx.inferenceHint}`,
  ];

  if (ctx.confidence === "inferred") {
    lines.push("");
    lines.push("IMPORTANT: Since this is inferred, use hedging language (\"I think\", \"I imagine\", \"if I had to guess\"). Do not state inferred things as certain facts.");
  } else if (ctx.confidence === "medium") {
    lines.push("");
    lines.push("NOTE: Some of this answer draws on nearby context rather than direct memory. Mix confident statements from direct memories with gentler language for inferred parts.");
  }

  return lines.join("\n");
}
