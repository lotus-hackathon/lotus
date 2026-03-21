import Link from "next/link";

const featurePills = [
  "Memory Capture",
  "Time-Aware Personas",
  "Voice-Ready Conversations",
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pb-16 pt-14 sm:pt-20 lg:pb-24 lg:pt-24">
      <div className="hero-orb left-[6%] top-8 hidden lg:block" />
      <div className="hero-orb right-[5%] top-16 hidden 2xl:block h-52 w-52 opacity-20" />

      <div className="landing-shell grid items-center gap-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-14 xl:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] xl:gap-16">
        <div className="relative z-10 max-w-[680px]">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-accent">
            <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_rgba(167,139,250,0.65)]" />
            Built for memory, voice, and conversation
          </div>

          <h1 className="max-w-[11ch] text-6xl font-semibold tracking-tight text-foreground sm:text-7xl lg:text-8xl">
            Talk to the people you used to be.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-foreground/75 sm:text-xl">
            Echoes transforms memories into time-aware personas you can revisit,
            listen to, and speak with across different stages of life.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/memories"
              className="inline-flex items-center justify-center rounded-full bg-accent px-6 py-3 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:bg-[#b89cff]"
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

        <div className="relative z-10 min-w-0 lg:pl-2 xl:pl-8">
          <div className="glass-panel relative overflow-hidden rounded-[32px] p-4 sm:p-6 lg:p-7">
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

            <div className="mb-5 flex items-center justify-between gap-3">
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
              <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs text-accent">Memory captured</span>
                  <span className="text-xs text-muted">Age 14</span>
                </div>
                <p className="text-sm leading-6 text-foreground/85">
                  “I was scared on my first day of school. I kept pretending I
                  was okay even though I wanted to go home.”
                </p>
              </div>

              <div className="mx-auto h-14 w-px bg-gradient-to-b from-accent/70 via-accent/20 to-transparent" />

              <div className="rounded-3xl border border-accent/20 bg-accent/[0.07] p-4">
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

              <div className="space-y-3 rounded-3xl border border-white/10 bg-[#0c0c11] p-4">
                <div className="flex justify-end">
                  <div className="max-w-[80%] rounded-2xl rounded-br-md bg-white/7 px-4 py-3 text-sm text-foreground/85">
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
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  Voice-ready response
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}