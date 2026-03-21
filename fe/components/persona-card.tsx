"use client";

import { motion } from "framer-motion";
import type { Persona } from "@/types";

export function PersonaCard({ persona }: { persona: Persona }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-card overflow-hidden p-6 space-y-5"
    >
      <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">
          You at age{" "}
          <span className="text-accent">{persona.targetAge}</span>
        </h2>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted">
          {persona.sourceMemoryIds.length} memories
        </span>
      </div>

      <p className="text-sm leading-relaxed text-foreground/70">
        {persona.summary}
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 text-[11px] font-medium uppercase tracking-[0.15em] text-accent/60">
            Traits
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {persona.traits.map((trait) => (
              <span key={trait} className="rounded-full border border-accent/15 bg-accent/10 px-2.5 py-0.5 text-xs text-accent">
                {trait}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-[11px] font-medium uppercase tracking-[0.15em] text-cyan-400/60">
            Values
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {persona.values.map((value) => (
              <span key={value} className="rounded-full border border-cyan-400/15 bg-cyan-400/10 px-2.5 py-0.5 text-xs text-cyan-400">
                {value}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-[11px] font-medium uppercase tracking-[0.15em] text-orange-400/60">
            Worries
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {persona.worries.map((worry) => (
              <span key={worry} className="rounded-full border border-orange-400/15 bg-orange-400/10 px-2.5 py-0.5 text-xs text-orange-400">
                {worry}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-[11px] font-medium uppercase tracking-[0.15em] text-foreground/40">
            Speaking style
          </h3>
          <p className="text-sm italic leading-relaxed text-foreground/50">
            &ldquo;{persona.speakingStyle}&rdquo;
          </p>
        </div>
      </div>
    </motion.div>
  );
}
