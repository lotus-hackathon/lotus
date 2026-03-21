import type { Memory, Persona } from "@/types";

/**
 * A richer persona representation used internally for chat grounding.
 * Built from raw memories + the stored Persona fields.
 * Now date-aware: memories carry full dates, and the persona is a
 * cumulative diary-style identity up to the selected age.
 */
export interface StructuredPersona {
  targetAge: number;
  traits: string[];
  emotionalTendencies: string[];
  speakingStyle: string;
  values: string[];
  worries: string[];
  goals: string[];
  lifeStageNarrative: string;
  diaryTimeline: string;
  suggestedTone: string;
  keyMemories: KeyMemory[];
}

export interface KeyMemory {
  id: string;
  age: number;
  date: string;
  year: number;
  emotion: string;
  summary: string;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "unknown date";
    return `${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
  } catch {
    return "unknown date";
  }
}

function formatDateShort(iso: string): string {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "unknown";
    return `${MONTH_NAMES[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}`;
  } catch {
    return "unknown";
  }
}

// ── Life-stage profiles ─────────────────────────────────────────────────────

const LIFE_STAGE_PROFILES: Record<string, {
  range: [number, number];
  label: string;
  defaultGoals: string[];
  defaultTone: string;
  emotionalTendencies: string[];
}> = {
  adolescence: {
    range: [13, 17],
    label: "adolescence",
    defaultGoals: ["fit in", "figure out identity", "gain independence"],
    defaultTone: "uncertain, eager, emotionally volatile",
    emotionalTendencies: ["self-conscious", "idealistic", "impulsive"],
  },
  youngAdult: {
    range: [18, 24],
    label: "young adulthood",
    defaultGoals: ["find direction", "prove self", "build first real relationships"],
    defaultTone: "restless, exploratory, oscillating between confidence and doubt",
    emotionalTendencies: ["anxious about future", "homesick", "eager to prove worth"],
  },
  earlyCareer: {
    range: [25, 32],
    label: "early career",
    defaultGoals: ["build career stability", "deepen relationships", "define personal values"],
    defaultTone: "more grounded but still searching, beginning to reflect",
    emotionalTendencies: ["hopeful", "occasionally lonely", "growing self-awareness"],
  },
  midLife: {
    range: [33, 45],
    label: "mid-life",
    defaultGoals: ["find meaning beyond achievement", "nurture family", "confront mortality"],
    defaultTone: "reflective, measured, warm with occasional melancholy",
    emotionalTendencies: ["reflective", "protective", "nostalgic", "accepting"],
  },
  laterLife: {
    range: [46, 100],
    label: "later life",
    defaultGoals: ["preserve legacy", "make peace with past", "stay connected"],
    defaultTone: "wise, gentle, unhurried",
    emotionalTendencies: ["grateful", "contemplative", "tender"],
  },
};

function getLifeStageProfile(age: number) {
  for (const profile of Object.values(LIFE_STAGE_PROFILES)) {
    if (age >= profile.range[0] && age <= profile.range[1]) return profile;
  }
  return LIFE_STAGE_PROFILES.midLife;
}

// ── Memory processing ───────────────────────────────────────────────────────

function summarizeMemory(m: Memory): string {
  return m.content.length > 140 ? m.content.slice(0, 137) + "…" : m.content;
}

function buildKeyMemory(m: Memory): KeyMemory {
  return {
    id: m.id,
    age: m.age,
    date: formatDate(m.createdAt),
    year: m.year,
    emotion: m.emotion ?? "untagged",
    summary: summarizeMemory(m),
  };
}

// ── Diary timeline ──────────────────────────────────────────────────────────

/**
 * Build a chronological diary-style timeline from all memories up to targetAge.
 * Each entry reads like a journal passage with a date, giving the persona
 * a lived-in, cumulative feel.
 */
function buildDiaryTimeline(memories: Memory[], targetAge: number): string {
  if (memories.length === 0) {
    return "No diary entries exist before this age. This persona must draw on general life-stage patterns only.";
  }

  const entries = memories.map((m) => {
    const date = formatDate(m.createdAt);
    const emotionTag = m.emotion ? ` — feeling ${m.emotion}` : "";
    return `📅 ${date} (age ${m.age}${emotionTag}):\n   "${m.content}"`;
  });

  const header = memories.length === 1
    ? `One diary entry shapes this persona:`
    : `${memories.length} diary entries shape this persona, spanning ages ${memories[0].age} to ${memories[memories.length - 1].age}:`;

  return [header, "", ...entries].join("\n");
}

// ── Life-stage narrative ────────────────────────────────────────────────────

function buildLifeStageNarrative(memories: Memory[], targetAge: number): string {
  const lifeStage = getLifeStageProfile(targetAge);

  if (memories.length === 0) {
    return `At age ${targetAge} (${lifeStage.label}), this person is navigating life with no recorded diary entries. Responses should lean on general emotional truths for this life stage.`;
  }

  const earliest = memories[0];
  const latest = memories[memories.length - 1];
  const emotionArc = memories
    .filter((m) => m.emotion)
    .map((m) => m.emotion);

  const parts: string[] = [];

  parts.push(
    `This is you at age ${targetAge}, in the ${lifeStage.label} phase of your life.`
  );

  parts.push(
    `Your diary spans from ${formatDateShort(earliest.createdAt)} (age ${earliest.age}) through ${formatDateShort(latest.createdAt)} (age ${latest.age}) — ${memories.length} entries in total.`
  );

  if (emotionArc.length >= 2) {
    parts.push(
      `Your emotional journey across these years: ${emotionArc.join(" → ")}.`
    );
  }

  if (latest.age === targetAge) {
    parts.push(
      `Your most recent entry is from this very age — you are currently living through this moment.`
    );
  } else if (latest.age < targetAge) {
    const gap = targetAge - latest.age;
    parts.push(
      `Your last diary entry was ${gap} year${gap > 1 ? "s" : ""} ago at age ${latest.age}. You've continued growing since then, but without specific entries. Fill gaps with the emotional momentum of your earlier diary, not invented events.`
    );
  }

  return parts.join(" ");
}

// ── Goal / tendency inference ───────────────────────────────────────────────

function inferGoals(memories: Memory[], lifeStage: ReturnType<typeof getLifeStageProfile>): string[] {
  const goals = [...lifeStage.defaultGoals];
  const contentLower = memories.map((m) => m.content.toLowerCase()).join(" ");

  if (contentLower.includes("career") || contentLower.includes("job") || contentLower.includes("work")) {
    goals.push("build a meaningful career");
  }
  if (contentLower.includes("family") || contentLower.includes("mom") || contentLower.includes("dad") || contentLower.includes("parent")) {
    goals.push("maintain family connection");
  }
  if (contentLower.includes("friend")) {
    goals.push("nurture friendships");
  }
  if (contentLower.includes("move") || contentLower.includes("city") || contentLower.includes("town")) {
    goals.push("find a place that feels like home");
  }
  if (contentLower.includes("learn") || contentLower.includes("study") || contentLower.includes("college") || contentLower.includes("school")) {
    goals.push("keep growing and learning");
  }

  return [...new Set(goals)].slice(0, 6);
}

function inferEmotionalTendencies(
  memories: Memory[],
  lifeStage: ReturnType<typeof getLifeStageProfile>
): string[] {
  const tendencies = [...lifeStage.emotionalTendencies];
  const emotions = memories.map((m) => m.emotion?.toLowerCase()).filter(Boolean) as string[];

  if (emotions.includes("anxious") || emotions.includes("worried")) {
    tendencies.push("prone to overthinking");
  }
  if (emotions.includes("proud") || emotions.includes("hopeful")) {
    tendencies.push("quietly optimistic beneath the worry");
  }
  if (emotions.includes("reflective") || emotions.includes("wise")) {
    tendencies.push("drawn to looking back for meaning");
  }
  if (emotions.includes("pressured")) {
    tendencies.push("sensitive to external expectations");
  }
  if (emotions.includes("restless")) {
    tendencies.push("always feeling like something bigger is waiting");
  }
  if (emotions.includes("grounded")) {
    tendencies.push("starting to feel at peace with who you are");
  }

  return [...new Set(tendencies)].slice(0, 6);
}

// ── Public API ──────────────────────────────────────────────────────────────

/**
 * Build a StructuredPersona from raw memories and (optionally) an existing stored Persona.
 * The persona is cumulative: it wraps up every diary entry from the earliest
 * memory through the selected age into a single coherent identity.
 */
export function buildStructuredPersona(
  memories: Memory[],
  targetAge: number,
  existingPersona?: Persona | null
): StructuredPersona {
  const relevant = memories
    .filter((m) => m.age <= targetAge)
    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateA - dateB;
    });

  const lifeStage = getLifeStageProfile(targetAge);
  const keyMemories = relevant.map(buildKeyMemory);
  const traits = existingPersona?.traits ?? [];
  const values = existingPersona?.values ?? [];
  const worries = existingPersona?.worries ?? [];
  const speakingStyle = existingPersona?.speakingStyle ?? lifeStage.defaultTone;

  return {
    targetAge,
    traits,
    emotionalTendencies: inferEmotionalTendencies(relevant, lifeStage),
    speakingStyle,
    values,
    worries,
    goals: inferGoals(relevant, lifeStage),
    lifeStageNarrative: buildLifeStageNarrative(relevant, targetAge),
    diaryTimeline: buildDiaryTimeline(relevant, targetAge),
    suggestedTone: lifeStage.defaultTone,
    keyMemories,
  };
}

/**
 * Serialize a StructuredPersona into a prompt-ready text block for the LLM.
 * Includes the full diary timeline so the model feels the cumulative weight
 * of every entry, not just a summary.
 */
export function personaToPromptBlock(sp: StructuredPersona): string {
  const sections = [
    `## Who you are: age ${sp.targetAge}`,
    "",
    sp.lifeStageNarrative,
    "",
    `**Traits:** ${sp.traits.join(", ") || "not yet defined"}`,
    `**Emotional tendencies:** ${sp.emotionalTendencies.join(", ")}`,
    `**Values:** ${sp.values.join(", ") || "not yet defined"}`,
    `**Worries:** ${sp.worries.join(", ") || "not yet defined"}`,
    `**Goals:** ${sp.goals.join(", ")}`,
    `**Speaking style:** ${sp.speakingStyle}`,
    `**Suggested tone:** ${sp.suggestedTone}`,
    "",
    `## Your diary — everything that made you who you are`,
    `Read these as your own journal entries. They are your lived experience up to age ${sp.targetAge}.`,
    "",
    sp.diaryTimeline,
  ];

  return sections.join("\n");
}

/**
 * Build a short persona brief for safety redirects (lighter than the full block).
 */
export function personaToBrief(sp: StructuredPersona): string {
  const parts = [
    `You are age ${sp.targetAge}.`,
    sp.traits.length > 0 ? `Traits: ${sp.traits.join(", ")}.` : "",
    sp.worries.length > 0 ? `Current worries: ${sp.worries.slice(0, 3).join(", ")}.` : "",
    sp.goals.length > 0 ? `Current goals: ${sp.goals.slice(0, 3).join(", ")}.` : "",
    `Tone: ${sp.suggestedTone}.`,
  ];
  return parts.filter(Boolean).join(" ");
}
