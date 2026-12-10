import type { CSSProperties } from 'react';

// The homepage hero picture: an open fridge in a dark kitchen. The door swings open, the light comes
// on, and each item is labelled with when to use it. Pure CSS; with reduced motion it starts open.
type Food = { name: string; when: string; color: string; side: 'left' | 'right'; inset: number; shelf: number };

const TODAY = 'var(--fl-today)';
const SOON = 'var(--fl-soon)';
const FRESH = 'var(--fl-fresh)';

const SHELVES = [30, 56, 82];
const FOOD: Food[] = [
  { name: '2% Milk', when: 'today', color: TODAY, side: 'left', inset: 16, shelf: 30 },
  { name: 'Yogurt', when: '4 days', color: SOON, side: 'right', inset: 16, shelf: 30 },
  { name: 'Spinach', when: 'tomorrow', color: TODAY, side: 'left', inset: 24, shelf: 56 },
  { name: 'Chicken', when: '2 days', color: SOON, side: 'right', inset: 18, shelf: 56 },
  { name: 'Cheddar', when: '3 wks', color: FRESH, side: 'left', inset: 18, shelf: 82 },
  { name: 'Eggs', when: '4 wks', color: FRESH, side: 'right', inset: 22, shelf: 82 },
];

const LABEL = `An open fridge, each item labelled with when to use it: ${FOOD.map((f) => `${f.name}, ${f.when}`).join('; ')}.`;

export function OpenFridge() {
  return (
    <div className="fl-fridge" role="img" aria-label={LABEL}>
      <div className="fl-cavity" aria-hidden>
        <div className="fl-cone" />
        <div className="fl-lamp" />
        {SHELVES.map((top) => (
          <div key={top} className="fl-shelf" style={{ top: `${top}%` }} />
        ))}
        {FOOD.map((f) => (
          <div
            key={f.name}
            className="fl-food"
            style={{ '--c': f.color, [f.side]: f.inset, top: `calc(${f.shelf}% - 46px)` } as CSSProperties}
          >
            <i />
            {f.name} <small>{f.when}</small>
          </div>
        ))}
        <div className="fl-crisper" />
      </div>
      <div className="fl-door" aria-hidden />
      <div className="fl-spill" aria-hidden />
    </div>
  );
}
