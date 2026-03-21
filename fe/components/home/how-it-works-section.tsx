const steps = [
  {
    number: "01",
    title: "Capture memories",
    description:
      "Write or record important moments, reflections, milestones, and emotions from different periods of life.",
  },
  {
    number: "02",
    title: "Generate a persona",
    description:
      "Echoes shapes those memories into a time-aware version of you with its own voice, tone, and perspective.",
  },
  {
    number: "03",
    title: "Talk across time",
    description:
      "Ask questions, revisit turning points, and hear answers from a persona grounded in your own lived experience.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="px-4 py-16 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent/80">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            A simple MVP with a powerful emotional payoff
          </h2>
          <p className="mt-4 text-base leading-7 text-foreground/70">
            The experience should feel magical, but the flow must stay easy to
            understand. These three steps explain your concept instantly.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-[0_12px_40px_rgba(0,0,0,0.18)]"
            >
              <div className="mb-6 flex items-center justify-between">
                <span className="text-3xl font-semibold tracking-tight text-accent/90">
                  {step.number}
                </span>
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-muted">
                  Step
                </span>
              </div>
              <h3 className="text-xl font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-foreground/70">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}