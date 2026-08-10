import { motion } from 'framer-motion';
import { useRef, useState } from 'react';

interface RippleIntensitySelectorProps {
  value: number; // 0 = unset, 1-5 = selected
  onChange: (value: number) => void;
}

const LABELS: Record<number, string> = {
  1: 'Barely there',
  2: 'Noticeable',
  3: 'Insistent',
  4: 'Loud',
  5: 'Overwhelming',
};

const DESCRIPTIONS: Record<number, string> = {
  1: 'Noticed it, but obviously an intrusive thought — maybe it even made you laugh. Just cataloguing it, for academic purposes.',
  2: 'A little distracting. An annoying fly in the background, but generally manageable.',
  3: "A spider web you keep getting caught in — you know it's there, but the gravity pulls you in. Takes active effort to stay afloat.",
  4: 'Distressing and impeding function. Actively getting in the way of work or causing strain in relationships.',
  5: 'Completely debilitating. Impossible to function — you need to escape or sleep.',
};

const SIZES = [40, 80, 120, 160, 200]; // diameter of each ring, smallest to largest — equal-width radius bands (20px each) so every level is equally easy to hit

export function RippleIntensitySelector({ value, onChange }: RippleIntensitySelectorProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const display = hovered ?? value;

  // A single circular surface: the radius of a click/touch point determines which
  // ring (1-5) was "hit". This avoids stacking 5 overlapping circular buttons, which
  // makes the outer rings unclickable since inner rings sit on top of the same center.
  function levelFromPoint(clientX: number, clientY: number): number {
    const el = stageRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dist = Math.hypot(clientX - cx, clientY - cy);
    const radius = dist; // distance from center in px
    for (let i = 0; i < SIZES.length; i++) {
      if (radius <= SIZES[i] / 2) return i + 1;
    }
    return 5; // beyond outermost ring still counts as max, generous touch target
  }

  function handlePointer(e: React.PointerEvent) {
    const level = levelFromPoint(e.clientX, e.clientY);
    if (level > 0) setHovered(level);
  }

  function handleClick(e: React.MouseEvent) {
    const level = levelFromPoint(e.clientX, e.clientY);
    if (level > 0) onChange(level);
  }

  return (
    <div className="ripple-selector">
      <div
        ref={stageRef}
        className="ripple-stage"
        role="radiogroup"
        aria-label="Distress level, 1 to 5"
        onPointerMove={handlePointer}
        onPointerLeave={() => setHovered(null)}
        onClick={handleClick}
      >
        {[1, 2, 3, 4, 5].map((level, i) => {
          const size = SIZES[i];
          const isActive = display >= level;
          return (
            <motion.div
              key={level}
              role="radio"
              aria-checked={value === level}
              aria-label={`${level} - ${LABELS[level]}`}
              className="ripple-ring"
              style={{
                width: size,
                height: size,
                zIndex: i,
                x: '-50%',
                y: '-50%',
              }}
              animate={{
                backgroundColor: isActive
                  ? `rgba(164, 74, 63, ${0.1 + i * 0.05})`
                  : 'rgba(164, 74, 63, 0.04)',
                borderColor: isActive
                  ? 'rgba(164, 74, 63, 0.9)'
                  : 'rgba(164, 74, 63, 0.18)',
                scale: value === level ? [1, 1.08, 1] : 1,
              }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            />
          );
        })}
      </div>
      <div className="ripple-label-row">
        <span className="ripple-number">{display > 0 ? display : '–'}</span>
        <span className="ripple-text">{display > 0 ? LABELS[display] : 'Tap a ripple to rate distress'}</span>
      </div>
      <p className="ripple-description">{display > 0 ? DESCRIPTIONS[display] : ' '}</p>
      {/* Keyboard accessible fallback: real radio buttons, visually hidden but focusable */}
      <div className="ripple-sr-radios">
        {[1, 2, 3, 4, 5].map((level) => (
          <button
            key={level}
            type="button"
            className="ripple-sr-radio"
            aria-label={`Set distress to ${level} - ${LABELS[level]}`}
            onClick={() => onChange(level)}
            onFocus={() => setHovered(level)}
            onBlur={() => setHovered(null)}
          >
            {level}
          </button>
        ))}
      </div>
    </div>
  );
}
