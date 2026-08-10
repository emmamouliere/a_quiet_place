const BELIEF_LABELS: Record<number, string> = {
  1: "Doesn't feel true at all",
  2: 'Probably not true',
  3: "Hard to tell — could go either way",
  4: 'Feels pretty true',
  5: 'Feels completely true',
};

// Believability gets its own visual identity, distinct from the ripple: the phrase
// describing your current answer is literally out of focus at low belief and sharpens
// as belief rises — a small echo of what belief itself does to an intrusive thought.
export function BelievabilitySlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  // Blur is capped low enough to stay legible at every level — it should read as
  // "hazy", not as an actual obstacle to picking the option you meant. Opacity does
  // more of the work of distinguishing levels so legibility doesn't depend on blur alone.
  const blurPx = (5 - value) * 0.45;
  const opacity = 0.55 + value * 0.09;

  return (
    <div className="believability">
      <p className="believability-phrase" style={{ filter: `blur(${blurPx}px)`, opacity }}>
        {BELIEF_LABELS[value]}
      </p>
      <input
        type="range"
        min={1}
        max={5}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="ui-slider believability-range"
        aria-label="How true this thought feels, 1 to 5"
      />
      <div className="believability-scale-labels">
        <span>Clearly false</span>
        <span>Feels completely true</span>
      </div>
    </div>
  );
}
