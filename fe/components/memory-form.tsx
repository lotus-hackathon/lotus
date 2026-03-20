"use client";

import { useState } from "react";
import type { Memory } from "@/types";

interface MemoryFormProps {
  onAdd: (memory: Memory) => void;
}

export function MemoryForm({ onAdd }: MemoryFormProps) {
  const [content, setContent] = useState("");
  const [age, setAge] = useState("");
  const [year, setYear] = useState("");
  const [emotion, setEmotion] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() || !age || !year) return;

    const memory: Memory = {
      id: `mem-${Date.now()}`,
      userId: "demo-user",
      content: content.trim(),
      age: parseInt(age),
      year: parseInt(year),
      emotion: emotion.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    onAdd(memory);
    setContent("");
    setAge("");
    setYear("");
    setEmotion("");
    setIsOpen(false);
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full rounded-lg border border-dashed border-border p-4 text-sm text-muted transition-colors hover:border-accent hover:text-accent"
      >
        + Add a memory
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-border bg-surface p-4 space-y-4"
    >
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What happened? How did you feel? Write freely..."
        className="w-full resize-none rounded-md border border-border bg-background p-3 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
        rows={4}
        autoFocus
      />
      <div className="flex flex-wrap gap-3">
        <input
          type="number"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          placeholder="Age"
          min={1}
          max={120}
          className="w-20 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          required
        />
        <input
          type="number"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          placeholder="Year"
          min={1900}
          max={2100}
          className="w-24 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          required
        />
        <input
          type="text"
          value={emotion}
          onChange={(e) => setEmotion(e.target.value)}
          placeholder="Emotion (optional)"
          className="flex-1 min-w-[120px] rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
        />
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-accent-dim"
        >
          Save Memory
        </button>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-foreground"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
