import type { Persona } from "@/types";

export function PersonaCard({ persona }: { persona: Persona }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          You at age{" "}
          <span className="text-accent">{persona.targetAge}</span>
        </h2>
        <span className="text-xs text-muted">
          Based on {persona.sourceMemoryIds.length} memories
        </span>
      </div>

      <p className="text-sm leading-relaxed text-foreground/80">
        {persona.summary}
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted">
            Traits
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {persona.traits.map((trait) => (
              <span
                key={trait}
                className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs text-accent"
              >
                {trait}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted">
            Values
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {persona.values.map((value) => (
              <span
                key={value}
                className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs text-cyan-400"
              >
                {value}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted">
            Worries
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {persona.worries.map((worry) => (
              <span
                key={worry}
                className="rounded-full bg-orange-500/15 px-2.5 py-0.5 text-xs text-orange-400"
              >
                {worry}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted">
            Speaking style
          </h3>
          <p className="text-sm italic text-foreground/60">
            &ldquo;{persona.speakingStyle}&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}
