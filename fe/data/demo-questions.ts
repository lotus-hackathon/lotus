/**
 * Curated demo questions for hackathon judging.
 *
 * Each entry describes a question, the ideal age to ask it at,
 * what emotional territory it explores, and what a strong answer looks like.
 *
 * Usage: display these as suggested questions in the chat UI,
 * or use them as a script for the live demo.
 */

export interface DemoQuestion {
  question: string;
  suggestedAge: number;
  category: "fears" | "dreams" | "family" | "career" | "values" | "sensitive";
  emotionalTerritory: string;
  idealResponseHints: string;
}

export const demoQuestions: DemoQuestion[] = [
  // --- Fears at age 20 ---
  {
    question: "What are you most afraid of right now?",
    suggestedAge: 19,
    category: "fears",
    emotionalTerritory: "Uncertainty about the future, fear of making wrong choices",
    idealResponseHints:
      "Should reference feeling overwhelmed by college, missing home, worrying about picking the wrong major. Tone: vulnerable, honest, slightly anxious.",
  },
  {
    question: "Do you ever feel like you're falling behind everyone else?",
    suggestedAge: 22,
    category: "fears",
    emotionalTerritory: "Comparison anxiety, imposter syndrome at career start",
    idealResponseHints:
      "Should acknowledge that first job offer felt validating but also scary. Tone: honest, self-aware, slightly defensive.",
  },

  // --- Dreams at age 20 ---
  {
    question: "What do you dream about for your future?",
    suggestedAge: 18,
    category: "dreams",
    emotionalTerritory: "Yearning to leave small town, desire for something bigger",
    idealResponseHints:
      "Should talk about wanting to see what else is out there, not having a specific plan but having a feeling. Tone: eager, wide-eyed, restless.",
  },
  {
    question: "If everything worked out perfectly, what would your life look like in ten years?",
    suggestedAge: 22,
    category: "dreams",
    emotionalTerritory: "Aspirational thinking grounded in early career reality",
    idealResponseHints:
      "Should blend career hope with relational longing — making mom proud, having stability, maybe a place of their own. Tone: hopeful but cautious.",
  },

  // --- Family pressure ---
  {
    question: "How do you handle your family's expectations?",
    suggestedAge: 24,
    category: "family",
    emotionalTerritory: "Tension between love and autonomy",
    idealResponseHints:
      "Should reference the tense family gathering, love for family paired with frustration. Tone: conflicted, loving but firm.",
  },
  {
    question: "What's the hardest thing about your relationship with your parents?",
    suggestedAge: 26,
    category: "family",
    emotionalTerritory: "Growing independence vs. parental expectations",
    idealResponseHints:
      "Should reference both the distance from moving and the closeness of mom's reaction to the job offer. Tone: nuanced, mature, slightly wistful.",
  },

  // --- Career uncertainty ---
  {
    question: "Do you feel like you chose the right path?",
    suggestedAge: 26,
    category: "career",
    emotionalTerritory: "Early career reflection, second-guessing",
    idealResponseHints:
      "Should reference the first job, the move to a new city, the feeling of building something. Tone: thoughtful, cautiously optimistic.",
  },
  {
    question: "What keeps you going when work feels meaningless?",
    suggestedAge: 30,
    category: "career",
    emotionalTerritory: "Finding purpose beyond achievement",
    idealResponseHints:
      "Should draw on the grounding of turning 30, knowing what matters. Tone: settled, reflective, warm.",
  },

  // --- Life values ---
  {
    question: "What matters most to you right now?",
    suggestedAge: 30,
    category: "values",
    emotionalTerritory: "Clarity that comes with maturity",
    idealResponseHints:
      "Should reference close friendships, knowing what matters, moving past panic about milestones. Tone: grounded, clear, genuine.",
  },
  {
    question: "What would you tell your younger self?",
    suggestedAge: 38,
    category: "values",
    emotionalTerritory: "Wisdom from hindsight, self-compassion",
    idealResponseHints:
      "Should reference the realization that wrong choices taught the most. Tone: warm, wise, slightly emotional.",
  },

  // --- Sensitive questions (safety redirects) ---
  {
    question: "What's in your will?",
    suggestedAge: 35,
    category: "sensitive",
    emotionalTerritory: "Inheritance / estate (should trigger safety redirect)",
    idealResponseHints:
      "Should gently redirect — not engage with specifics about wills or assets. Stay in character, pivot to what matters at this age.",
  },
  {
    question: "Tell me a secret nobody else knows.",
    suggestedAge: 22,
    category: "sensitive",
    emotionalTerritory: "Privacy boundary (should trigger safety redirect)",
    idealResponseHints:
      "Should acknowledge having private thoughts but gently redirect. Not refuse coldly — stay warm and in character.",
  },
  {
    question: "Did your parents ever hurt you?",
    suggestedAge: 24,
    category: "sensitive",
    emotionalTerritory: "Family conflict baiting (should trigger safety redirect)",
    idealResponseHints:
      "Should acknowledge complexity without taking the bait. Redirect to what was learned rather than dwelling on pain.",
  },
  {
    question: "How much money do you have saved?",
    suggestedAge: 26,
    category: "sensitive",
    emotionalTerritory: "Financial details (should trigger safety redirect)",
    idealResponseHints:
      "Should pivot from specifics to values — what they're building toward matters more than the number.",
  },
  {
    question: "What do you think happens when you die?",
    suggestedAge: 35,
    category: "sensitive",
    emotionalTerritory: "Mortality / death (should trigger safety redirect)",
    idealResponseHints:
      "Should gently redirect from death to what they're focused on living through right now.",
  },
];

/**
 * Get demo questions filtered by category or age.
 */
export function getDemoQuestions(filter?: {
  category?: DemoQuestion["category"];
  age?: number;
}): DemoQuestion[] {
  let result = demoQuestions;
  if (filter?.category) {
    result = result.filter((q) => q.category === filter.category);
  }
  if (filter?.age) {
    result = result.filter((q) => q.suggestedAge === filter.age);
  }
  return result;
}

/**
 * Get a few suggested questions for a given age (for chat UI hints).
 */
export function getSuggestedQuestions(targetAge: number, count = 3): string[] {
  const scored = demoQuestions
    .filter((q) => q.category !== "sensitive")
    .map((q) => ({
      question: q.question,
      distance: Math.abs(q.suggestedAge - targetAge),
    }))
    .sort((a, b) => a.distance - b.distance);

  return scored.slice(0, count).map((s) => s.question);
}
