"use client";

interface PersonaSliderProps {
  ages: number[];
  selectedAge: number;
  onChange: (age: number) => void;
}

export function PersonaSlider({
  ages,
  selectedAge,
  onChange,
}: PersonaSliderProps) {
  const selectedIndex = ages.indexOf(selectedAge);
  const currentIndex = selectedIndex >= 0 ? selectedIndex : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">
          Select a life stage
        </label>
        <span className="text-sm text-accent font-semibold">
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
        className="w-full accent-accent"
      />
      <div className="flex justify-between">
        {ages.map((age, i) => (
          <button
            key={age}
            onClick={() => onChange(ages[i])}
            className={`text-xs transition-colors ${
              age === selectedAge
                ? "font-semibold text-accent"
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
