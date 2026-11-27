"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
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
    return () => { cancelled = true; };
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
    if (!res.ok) {
      const data = await res.json().catch(() => null) as { error?: string } | null;
      throw new Error(data?.error ?? (res.status === 413 ? "Upload too large. Use a shorter clip." : "Could not save memory. Please try again."));
    }
    const saved = (await res.json()) as Memory;
    setMemories((prev) => [...prev, saved]);
    return true;
  }

  if (loading) {
    return (
      <div className="page-shell flex flex-1 items-center justify-center py-16">
        <div className="flex items-center gap-2 text-sm text-muted">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-accent" />
          Loading memories…
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="page-shell py-8">
        <p className="text-sm text-red-400">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="page-shell py-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="page-header"
      >
        <div className="label">
          <span className="label-dot" />
          Your diary across time
        </div>
        <h1>Your Memories</h1>
        <p className="subtitle">
          A timeline of your life experiences. These diary entries shape your
          personas and ground every conversation.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="mb-8"
      >
        <MemoryForm onSave={handleSave} />
      </motion.div>

      {sorted.length > 0 && (
        <div className="mt-8">
          <p className="mb-5 text-xs font-medium uppercase tracking-[0.2em] text-accent/70">
            {sorted.length} {sorted.length === 1 ? "entry" : "entries"} · ages {sorted[0].age}–{sorted[sorted.length - 1].age}
          </p>
          {sorted.map((memory, i) => (
            <MemoryCard key={memory.id} memory={memory} index={i} />
          ))}
        </div>
      )}

      {sorted.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-8 text-center"
        >
          <p className="text-foreground/60">No memories yet.</p>
          <p className="mt-1 text-sm text-muted">Write your first diary entry above to begin.</p>
        </motion.div>
      )}
    </div>
  );
}
