"use client";

interface PersonaSliderProps {
  ages: number[];
  selectedAge: number;
  onChange: (age: number) => void;
}

export function PersonaSlider({ ages, selectedAge, onChange }: PersonaSliderProps) {
  const selectedIndex = ages.indexOf(selectedAge);
  const currentIndex = selectedIndex >= 0 ? selectedIndex : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent/70">
          Select a life stage
        </p>
        <span className="rounded-full border border-accent/20 bg-accent/10 px-3 py-1 text-sm font-semibold text-accent">
          Age {selectedAge}
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={ages.length - 1}
        step={1}
        value={currentIndex}
        onChange={(e) => onChange(ages[parseInt(e.target.value)])}
        className="accent-slider w-full"
      />

      <div className="flex justify-between">
        {ages.map((age, i) => (
          <button
            key={age}
            onClick={() => onChange(ages[i])}
            className={`rounded-full px-2.5 py-1 text-xs font-medium transition-all ${
              age === selectedAge
                ? "bg-accent/15 text-accent shadow-[0_0_8px_rgba(167,139,250,0.2)]"
                : "text-muted hover:text-foreground"
            }`}
          >
            {age}
          </button>
        ))}
      </div>
    </div>
  );
}
