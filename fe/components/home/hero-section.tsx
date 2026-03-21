import Link from "next/link";

const featurePills = [
  "Memory Capture",
  "Time-Aware Personas",
  "Voice-Ready Conversations",
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:pb-24 lg:pt-24">
      <div className="hero-orb left-[8%] top-10" />
      <div className="hero-orb right-[10%] top-28 h-64 w-64 opacity-40" />

      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-accent">
            <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_12px_rgba(167,139,250,0.8)]" />
            Built for memory, voice, and conversation
          </div>

          <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            Talk to the people you used to be.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-foreground/75 sm:text-xl">
            Echoes transforms memories into time-aware personas you can revisit,
            listen to, and speak with across different stages of life.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/memories"
              className="inline-flex items-center justify-center rounded-full bg-accent px-6 py-3 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:bg-[#b89cff] hover:shadow-[0_0_30px_rgba(167,139,250,0.35)]"
            >
              Create Your First Memory
            </Link>
            <Link
              href="/chat"
              className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-foreground transition-all hover:-translate-y-0.5 hover:bg-white/8"
            >
              See Demo Conversation
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {featurePills.map((pill) => (
              <span
                key={pill}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-foreground/75"
              >
                {pill}
              </span>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <div className="glass-panel relative overflow-hidden rounded-[32px] p-4 sm:p-6">
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-accent/80">
                  MVP Preview
                </p>
                <h2 className="mt-1 text-lg font-semibold text-foreground">
                  Memory → Persona → Conversation
                </h2>
              </div>
              <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted">
                Live concept
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs text-accent">Memory captured</span>
                  <span className="text-xs text-muted">Age 14</span>
                </div>
                <p className="text-sm leading-6 text-foreground/85">
                  “I was scared on my first day of school. I kept pretending I
                  was okay even though I wanted to go home.”
                </p>
              </div>

              <div className="mx-auto h-16 w-px bg-gradient-to-b from-accent/80 via-accent/20 to-transparent" />

              <div className="rounded-3xl border border-accent/20 bg-accent/10 p-4 shadow-[0_0_40px_rgba(167,139,250,0.08)]">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs text-accent">Persona generated</span>
                  <span className="text-xs text-muted">You at 37</span>
                </div>
                <p className="text-sm leading-6 text-foreground/85">
                  Reflective, gentle, protective, and more confident than before.
                  Carries a strong memory of feeling out of place, but learned
                  how to reassure others through it.
                </p>
              </div>

              <div className="space-y-3 rounded-3xl border border-white/10 bg-[#0d0d12] p-4">
                <div className="flex justify-end">
                  <div className="max-w-[80%] rounded-2xl rounded-br-md bg-white/8 px-4 py-3 text-sm text-foreground/85">
                    Were we always this afraid of starting over?
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-accent px-4 py-3 text-sm text-background">
                    More than we admitted. But we kept going anyway, and that is
                    why you can ask me this now.
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 text-xs text-muted">
                  <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_12px_rgba(167,139,250,0.7)]" />
                  Voice-ready response
                </div>
              </div>
            </div>
          </div>

          <div className="float-card absolute -left-5 top-10 hidden w-52 rounded-3xl border border-white/10 bg-black/55 p-4 backdrop-blur-xl lg:block">
            <p className="text-xs uppercase tracking-[0.2em] text-muted">
              Timeline
            </p>
            <div className="mt-3 space-y-3">
              <div className="flex items-center gap-3 text-sm text-foreground/80">
                <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                Age 12 — First school play
              </div>
              <div className="flex items-center gap-3 text-sm text-foreground/80">
                <span className="h-2.5 w-2.5 rounded-full bg-accent/60" />
                Age 18 — Leaving home
              </div>
              <div className="flex items-center gap-3 text-sm text-foreground/80">
                <span className="h-2.5 w-2.5 rounded-full bg-accent/40" />
                Age 30 — Finding your voice
              </div>
            </div>
          </div>

          <div className="float-card float-card-delay absolute -right-5 bottom-10 hidden w-56 rounded-3xl border border-white/10 bg-black/55 p-4 backdrop-blur-xl lg:block">
            <p className="text-xs uppercase tracking-[0.2em] text-muted">
              Audio layer
            </p>
            <div className="mt-4 flex items-end gap-1">
              {[18, 32, 20, 40, 28, 16, 36, 24, 30].map((height, index) => (
                <span
                  key={index}
                  style={{ height }}
                  className="w-2 rounded-full bg-accent/80"
                />
              ))}
            </div>
            <p className="mt-3 text-sm text-foreground/75">
              Replay a response with voice to make memories feel alive again.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}