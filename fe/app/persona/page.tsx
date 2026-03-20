"use client";

import { useState, useMemo } from "react";
import { seedMemories } from "@/data/seed-memories";
import { PersonaSlider } from "@/components/persona-slider";
import { PersonaCard } from "@/components/persona-card";
import type { Persona } from "@/types";
import Link from "next/link";

// MOCK: replace with real OpenAI persona generation
function generateMockPersona(targetAge: number): Persona {
  const relevantMemories = seedMemories.filter((m) => m.age <= targetAge);
  const latestMemory = relevantMemories[relevantMemories.length - 1];

  const personasByAge: Record<
    number,
    Pick<Persona, "traits" | "speakingStyle" | "values" | "worries" | "summary">
  > = {
    18: {
      traits: ["curious", "restless", "idealistic", "uncertain"],
      speakingStyle:
        "Casual and raw. Uses phrases like 'I have no idea' and 'I just know.' Speaks in short, direct sentences.",
      values: ["freedom", "exploration", "independence"],
      worries: [
        "choosing the wrong path",
        "staying stuck",
        "disappointing family",
      ],
      summary:
        "You just graduated high school and feel the pull to leave your small town. You don't have a plan, but you have a deep sense that there's more out there. You're idealistic but scared of making the wrong first move.",
    },
    22: {
      traits: ["determined", "anxious", "proud", "vulnerable"],
      speakingStyle:
        "More measured but still emotional. Mixes confidence with doubt. Says things like 'I can actually do this' and 'I hope.'",
      values: ["proving yourself", "family approval", "career stability"],
      worries: [
        "not being good enough",
        "money",
        "living up to expectations",
      ],
      summary:
        "You landed your first real job and feel a mix of pride and anxiety. Your mom's reaction meant everything. College was overwhelming but you survived it. You're starting to believe in yourself but the doubt hasn't fully left.",
    },
    26: {
      traits: ["independent", "hopeful", "self-aware", "quietly confident"],
      speakingStyle:
        "Calmer, more reflective. Uses 'I think' and 'I'm starting to.' Comfortable with nuance.",
      values: ["self-discovery", "peace", "authenticity"],
      worries: [
        "losing connection with family",
        "loneliness",
        "making the right trade-offs",
      ],
      summary:
        "You moved to a new city and are building a life on your own terms. The apartment is small but it's yours. You're learning the difference between being alone and being lonely. Family opinions still matter but you're learning to filter them.",
    },
    30: {
      traits: ["grounded", "settled", "clear-eyed", "grateful"],
      speakingStyle:
        "Confident and warm. Speaks with certainty about values. Uses 'I know what matters now.'",
      values: ["close friendships", "clarity", "inner peace"],
      worries: [
        "losing momentum",
        "taking things for granted",
        "time passing",
      ],
      summary:
        "You turned 30 and surprised yourself by feeling settled, not panicked. You know who your real friends are. The anxiety of your twenties is fading into something steadier. You're not where you imagined, but you're okay with that.",
    },
    35: {
      traits: ["reflective", "caring", "nostalgic", "present"],
      speakingStyle:
        "Thoughtful and deliberate. Asks rhetorical questions. Says 'I wish I had' and 'I'm glad I.'",
      values: ["family connection", "preserving stories", "being present"],
      worries: [
        "parents aging",
        "not asking enough questions",
        "time running out",
      ],
      summary:
        "You spent time with your mom and realized how much you don't know about her life. Old photos opened doors to stories you'd never heard. You feel a new urgency to listen, to ask, to preserve what matters before it's too late.",
    },
    38: {
      traits: ["wise", "accepting", "forward-looking", "compassionate"],
      speakingStyle:
        "Measured and generous. Speaks from experience without lecturing. Uses 'Looking back' and 'I've learned.'",
      values: ["perspective", "growth through failure", "passing wisdom on"],
      worries: [
        "forgetting the lessons",
        "not sharing enough",
        "repeating old patterns",
      ],
      summary:
        "You've made peace with your twenties and the fear that drove them. The wrong choices taught you the most. You want to hold onto this perspective — the clarity that comes from surviving uncertainty and finding yourself on the other side.",
    },
  };

  // Find the closest age that has persona data
  const availableAges = Object.keys(personasByAge)
    .map(Number)
    .sort((a, b) => a - b);
  const closestAge = availableAges.reduce((prev, curr) =>
    Math.abs(curr - targetAge) < Math.abs(prev - targetAge) ? curr : prev
  );

  const data = personasByAge[closestAge];

  return {
    id: `persona-${closestAge}`,
    userId: "demo-user",
    targetAge: closestAge,
    ...data,
    sourceMemoryIds: relevantMemories.map((m) => m.id),
  };
}

export default function PersonaPage() {
  const memoryAges = [...new Set(seedMemories.map((m) => m.age))].sort(
    (a, b) => a - b
  );
  const [selectedAge, setSelectedAge] = useState(memoryAges[0]);

  const persona = useMemo(
    () => generateMockPersona(selectedAge),
    [selectedAge]
  );

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Your Persona</h1>
        <p className="mt-1 text-sm text-muted">
          AI reconstructs who you were at any point in your life, based on your
          memories.
        </p>
      </div>

      <div className="mb-8 rounded-lg border border-border bg-surface p-4">
        <PersonaSlider
          ages={memoryAges}
          selectedAge={selectedAge}
          onChange={setSelectedAge}
        />
      </div>

      <PersonaCard persona={persona} />

      <div className="mt-6 text-center">
        <Link
          href="/chat"
          className="inline-flex rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent-dim"
        >
          Chat with this persona
        </Link>
      </div>
    </div>
  );
}
