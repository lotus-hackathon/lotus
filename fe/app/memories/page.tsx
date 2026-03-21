"use client";

import { useState, useEffect } from "react";
import { MemoryCard } from "@/components/memory-card";
import { MemoryForm } from "@/components/memory-form";
import type { MemorySavePayload } from "@/components/memory-form";
import type { Memory } from "@/types";

export default function MemoriesPage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/memories");
        if (!res.ok) throw new Error("Failed to load memories");
        const data = (await res.json()) as Memory[];
        if (!cancelled) setMemories(data);
      } catch {
        if (!cancelled) setLoadError("Could not load memories.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const sorted = [...memories].sort((a, b) => a.age - b.age);

  async function handleSave(payload: MemorySavePayload): Promise<boolean> {
    const fd = new FormData();
    fd.append("content", payload.content);
    fd.append("age", String(payload.age));
    fd.append("year", String(payload.year));
    if (payload.emotion) fd.append("emotion", payload.emotion);
    if (payload.videoBlob) fd.append("video", payload.videoBlob, "diary.webm");
    if (payload.audioBlob) fd.append("audio", payload.audioBlob, "diary-audio.webm");

    const res = await fetch("/api/memories", { method: "POST", body: fd });
    if (!res.ok) return false;
    const saved = (await res.json()) as Memory;
    setMemories((prev) => [...prev, saved]);
    return true;
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 text-center text-sm text-muted">
        Loading memories…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-8">
        <p className="text-sm text-red-400">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Your Memories</h1>
        <p className="mt-1 text-sm text-muted">
          A timeline of your life experiences. These memories shape your
          personas. Text + metadata live in{" "}
          <code className="text-xs">data/db.json</code>; video clips in{" "}
          <code className="text-xs">data/uploads/</code>.
        </p>
      </div>

      <div className="mb-6">
        <MemoryForm onSave={handleSave} />
      </div>

      <div className="mt-8">
        {sorted.map((memory) => (
          <MemoryCard key={memory.id} memory={memory} />
        ))}
      </div>
    </div>
  );
}
