import { BellRing, ChartColumn, ChefHat, Mic, Refrigerator } from 'lucide-react';
import { useState } from 'react';
import { spotlight } from '../../hooks/useFridgeLight';

// "Four things it does while you're not looking": spotlight cards, each with a small picture of
// the app. The Talk card can be played with; all of it is scripted, nothing calls the AI.

function plusDays(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function weekday(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString(undefined, { weekday: 'short' });
}

const TALK = [
  {
    id: 'milk',
    said: 'Used half the milk and moved the chicken to the freezer.',
    rows: [
      ['2% Milk', '1 gal', '0.5 gal'],
      ['Chicken thighs', 'Fridge', 'Freezer'],
      ['Chicken thighs', plusDays(2), plusDays(92)],
    ],
  },
  {
    id: 'spinach',
    said: 'Threw out the spinach.',
    rows: [
      ['Baby spinach', 'In the fridge', 'Tossed'],
      ['Waste this week', '0 items', '1 item'],
    ],
  },
  {
    id: 'yogurt',
    said: 'Opened the yogurt today.',
    rows: [
      ['Greek yogurt', 'Unopened', 'Opened'],
      ['Greek yogurt', plusDays(21), plusDays(7)],
    ],
  },
] as const;

function TalkCard() {
  const [pick, setPick] = useState<(typeof TALK)[number]>(TALK[0]);
  return (
    <article className="fl-spot" {...spotlight()}>
      <span className="fl-spot-k">
        <Mic size={17} aria-hidden /> Talk
      </span>
      <h3>Say what happened. Check. Confirm.</h3>
      <p aria-live="polite">"{pick.said}"</p>
      <div className="fl-chips" role="group" aria-label="Try a sentence">
        {TALK.map((t) => (
          <button key={t.id} type="button" className="fl-chip" aria-pressed={pick.id === t.id} onClick={() => setPick(t)}>
            {t.id === 'milk' ? 'Milk and chicken' : t.id === 'spinach' ? 'Tossed spinach' : 'Opened yogurt'}
          </button>
        ))}
      </div>
      <div className="fl-mock" aria-label="Preview of the changes: nothing is saved until you confirm" role="group">
        {pick.rows.map(([name, from, to], i) => (
          <div key={`${pick.id}-${i}`} className="fl-mrow">
            <span>{name}</span>
            <span className="fl-old">
              <span className="sr-only">from </span>
              {from}
            </span>
            <span aria-hidden>→</span>
            <span className="fl-new">
              <span className="sr-only">to </span>
              {to}
            </span>
          </div>
        ))}
      </div>
    </article>
  );
}

const DAYS = [1, 0, 2, 3, 1, 0, 2];

export function Spotlights() {
  return (
    <div className="fl-spot-grid">
      <TalkCard />

      <article className="fl-spot" {...spotlight()}>
        <span className="fl-spot-k">
          <ChefHat size={17} aria-hidden /> Cook
        </span>
        <h3>Dinner from what's about to go.</h3>
        <p>Pick what to use, say what you feel like.</p>
        <div className="fl-mock">
          <ul className="fl-chips m-0 list-none p-0" aria-label="Ingredients, two picked">
            {['Spinach', 'Chicken', 'Cheddar', 'Rice', 'Eggs'].map((c, i) => (
              <li key={c} className={`fl-chip ${i < 2 ? 'on' : ''}`}>
                {c}
                {i < 2 && <span className="sr-only"> (picked)</span>}
              </li>
            ))}
          </ul>
          <ul className="fl-recs m-0 mt-3 list-none p-0" aria-label="Three recipe ideas">
            {[
              ['Spinach chicken skillet', '30 min'],
              ['Chicken quesadillas', '20 min'],
              ['Green fried rice', '15 min'],
            ].map(([name, time]) => (
              <li key={name} className="fl-rec">
                {name}
                <small>{time}</small>
              </li>
            ))}
          </ul>
        </div>
      </article>

      <article className="fl-spot" {...spotlight()}>
        <span className="fl-spot-k">
          <BellRing size={17} aria-hidden /> Remind
        </span>
        <h3>One quiet nudge at 8:00 AM.</h3>
        <p>Grouped, in your timezone. Never one ping per item.</p>
        <div className="fl-mock">
          <div className="fl-daystrip" aria-hidden>
            {DAYS.map((n, i) => (
              <span key={i} className={i === 3 ? 'now' : undefined}>
                {weekday(i - 3)}
                <b>{n}</b>
              </span>
            ))}
          </div>
          <div className="fl-lock fl-old-note">
            <span className="ic" aria-hidden>
              <Refrigerator size={20} />
            </span>
            <div>
              <b>2 things to use today</b>
              <br />
              <small>Greek yogurt, cilantro</small>
            </div>
            <small>{weekday(-1)}</small>
          </div>
          <div className="fl-lock">
            <span className="ic" aria-hidden>
              <Refrigerator size={20} />
            </span>
            <div>
              <b>3 things to use today</b>
              <br />
              <small>2% Milk, baby spinach, leftover rice</small>
            </div>
            <small>8:00</small>
          </div>
        </div>
      </article>

      <article className="fl-spot" {...spotlight()}>
        <span className="fl-spot-k">
          <ChartColumn size={17} aria-hidden /> Track
        </span>
        <h3>Watch the waste line fall.</h3>
        <p>Used versus tossed, money saved versus wasted.</p>
        <div className="fl-mock">
          <svg className="fl-spark" viewBox="0 0 400 140" preserveAspectRatio="none" role="img" aria-label="Example: money saved rising and money wasted falling over 8 weeks">
            <defs>
              <linearGradient id="fl-sg" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#84dd63" stopOpacity=".35" />
                <stop offset="1" stopColor="#84dd63" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 120 L57 104 L114 108 L171 80 L228 70 L285 46 L342 36 L400 18 L400 140 L0 140Z" fill="url(#fl-sg)" />
            <path d="M0 120 L57 104 L114 108 L171 80 L228 70 L285 46 L342 36 L400 18" fill="none" stroke="#84dd63" strokeWidth="3" vectorEffect="non-scaling-stroke" />
            <path
              d="M0 40 L57 52 L114 50 L171 78 L228 86 L285 104 L342 110 L400 122"
              fill="none"
              stroke="#ff7a5c"
              strokeWidth="2"
              strokeDasharray="5 5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <p className="fl-spark-key">
            <span style={{ color: 'var(--fl-fresh)' }}>Saved $64.20</span>
            <span style={{ color: 'var(--fl-today)' }}>Wasted $7.80</span>
          </p>
          <p className="mt-1 text-[0.8125rem]" style={{ color: 'var(--fl-text-3)' }}>
            A sample kitchen over 8 weeks
          </p>
        </div>
      </article>
    </div>
  );
}
