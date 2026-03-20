"use client";

import { useState } from "react";
import { seedMemories } from "@/data/seed-memories";
import { MemoryCard } from "@/components/memory-card";
import { MemoryForm } from "@/components/memory-form";
import type { Memory } from "@/types";

export default function MemoriesPage() {
  const [memories, setMemories] = useState<Memory[]>(seedMemories);

  const sorted = [...memories].sort((a, b) => a.age - b.age);

  function handleAdd(memory: Memory) {
    setMemories((prev) => [...prev, memory]);
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Your Memories</h1>
        <p className="mt-1 text-sm text-muted">
          A timeline of your life experiences. These memories shape your
          personas.
        </p>
      </div>

      <div className="mb-6">
        <MemoryForm onAdd={handleAdd} />
      </div>

      <div className="mt-8">
        {sorted.map((memory) => (
          <MemoryCard key={memory.id} memory={memory} />
        ))}
      </div>
    </div>
  );
}
