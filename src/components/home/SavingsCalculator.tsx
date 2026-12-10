import { ArrowRight } from 'lucide-react';
import { useId, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useCountUp, useInView } from '../../hooks/useInView';
import { currencyFor } from '../../lib/format';

// Homepage "what is your waste costing you" calculator: ruler sliders, an LCD money readout and a
// 40-segment meter (one segment per percent of groceries thrown away). The money estimate only uses
// the visitor's own numbers; the weight uses UNEP's average of 79 kg of food wasted per person per
// year at home.
const KG_PER_PERSON = 79;
const SEGMENTS = 40;

function Ruler({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="fl-field">
      <label htmlFor={id}>
        {label}
        <output htmlFor={id}>{display}</output>
      </label>
      <div className="fl-ruler">
        <input
          id={id}
          className="fl-range"
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={display}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ '--p': `${pct}%` } as CSSProperties}
        />
      </div>
    </div>
  );
}

export function SavingsCalculator({ locale, signedIn }: { locale: string; signedIn: boolean }) {
  const [people, setPeople] = useState(2);
  const [spend, setSpend] = useState(120);
  const [share, setShare] = useState(15);
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const yearly = Math.round(spend * 52 * (share / 100) * 100); // cents
  const kg = people * KG_PER_PERSON;
  const money = useCountUp(yearly, inView);
  const weight = useCountUp(kg, inView);
  const currency = currencyFor(locale);
  const money0 = (n: number) => new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(n);

  return (
    <div ref={ref} className="fl-calc fl-glass">
      <div className="fl-calc-in">
        <Ruler label="People at home" value={people} min={1} max={8} step={1} display={String(people)} onChange={setPeople} />
        <Ruler label="Groceries per week" value={spend} min={20} max={400} step={5} display={money0(spend)} onChange={setSpend} />
        <Ruler label="Share that ends up in the bin" value={share} min={5} max={40} step={1} display={`${share}%`} onChange={setShare} />
        <p className="fl-calc-note">Your guess is fine. Most people underestimate it.</p>
      </div>

      <div className="fl-calc-out">
        <div className="fl-lcd">
          <span className="fl-lcd-label">Thrown away each year</span>
          <span className="fl-lcd-big" aria-live="polite">
            {money0(money / 100)}
          </span>
          <div className="fl-segs" aria-hidden>
            {Array.from({ length: SEGMENTS }, (_, i) => (
              <i key={i} className={i < share ? 'on' : undefined} />
            ))}
          </div>
          <div className="fl-segs-scale" aria-hidden>
            <span>0%</span>
            <span>20%</span>
            <span>40% in the bin</span>
          </div>
          <p>
            Plus about <b>{Math.round(weight)} kg</b> of food, if your home is like the global average (UNEP 2024).
          </p>
        </div>
        <Link to={signedIn ? '/' : '/signup'} className="fl-btn fl-btn-light">
          {signedIn ? 'Open your kitchen' : 'Start saving it'} <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
