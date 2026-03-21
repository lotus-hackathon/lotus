"use client";

import { motion } from "framer-motion";
import type { Memory } from "@/types";

const emotionColors: Record<string, string> = {
  restless: "bg-yellow-400/10 text-yellow-400 border-yellow-400/20",
  anxious: "bg-orange-400/10 text-orange-400 border-orange-400/20",
  proud: "bg-emerald-400/10 text-emerald-400 border-emerald-400/20",
  pressured: "bg-red-400/10 text-red-400 border-red-400/20",
  hopeful: "bg-cyan-400/10 text-cyan-400 border-cyan-400/20",
  grounded: "bg-blue-400/10 text-blue-400 border-blue-400/20",
  reflective: "bg-purple-400/10 text-purple-400 border-purple-400/20",
  wise: "bg-indigo-400/10 text-indigo-400 border-indigo-400/20",
};

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return "";
  }
}

export function MemoryCard({ memory, index = 0 }: { memory: Memory; index?: number }) {
  const colorClass =
    emotionColors[memory.emotion ?? ""] ?? "bg-white/5 text-muted border-white/10";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: "easeOut" }}
      className="group relative flex gap-4"
    >
      <div className="flex flex-col items-center">
        <div className="h-3.5 w-3.5 rounded-full border-2 border-accent bg-background shadow-[0_0_8px_rgba(167,139,250,0.3)]" />
        <div className="w-px flex-1 bg-gradient-to-b from-accent/30 to-transparent" />
      </div>

      <div className="glass-card mb-5 flex-1 p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-accent">Age {memory.age}</span>
          <span className="text-xs text-muted">{formatDate(memory.createdAt)}</span>
          {memory.emotion && (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${colorClass}`}
            >
              {memory.emotion}
            </span>
          )}
        </div>
        <p className="text-sm leading-relaxed text-foreground/75">
          {memory.content}
        </p>
        {memory.hasVideo && (
          <video
            src={`/api/media/${memory.id}/video`}
            controls
            playsInline
            className="mt-4 w-full max-w-md rounded-xl border border-white/10 bg-black/40"
          />
        )}
      </div>
    </motion.div>
  );
}
