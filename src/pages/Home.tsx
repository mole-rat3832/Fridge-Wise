import {
  ArrowRight,
  Camera,
  Download,
  Eye,
  FileClock,
  Gauge,
  Lock,
  Palette,
  Plus,
  Search,
  ShieldCheck,
  Smartphone,
  Undo2,
  Users,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { OpenFridge } from '../components/home/OpenFridge';
import { SavingsCalculator } from '../components/home/SavingsCalculator';
import { Spotlights } from '../components/home/Spotlights';
import { useScrollLit } from '../hooks/useFridgeLight';
import { useCountUp, useInView } from '../hooks/useInView';
import { prefersReducedMotion } from '../hooks/useTypewriter';
import { useAuth } from '../state/auth';

// The public homepage, in the Fridge Light style: a dark kitchen, an open fridge, and light falling on
// the one thing that matters. Effects are plain CSS and React; each has a still state for reduced motion.
const SOURCE_URL = 'https://news.un.org/en/node/1148036';

function Cta({ signedIn, label = 'Start free' }: { signedIn: boolean; label?: string }) {
  return (
    <Link to={signedIn ? '/' : '/signup'} className="fl-btn fl-btn-light">
      {signedIn ? 'Open your kitchen' : label} <ArrowRight size={18} aria-hidden />
    </Link>
  );
}

function Hero({ signedIn, heroRef }: { signedIn: boolean; heroRef: RefObject<HTMLElement | null> }) {
  return (
    <section ref={heroRef} className="fl-hero" aria-labelledby="hero-title">
      <div className="fl-wrap fl-hero-grid">
        <div>
          <h1 id="hero-title">
            Know what's in your fridge <span>before you open it.</span>
          </h1>
          <p className="fl-lede">
            Scan a grocery receipt and FridgeWise keeps the list for you. It tells you, the morning it matters, what to use first, and turns it into dinner.
          </p>
          <div className="fl-hero-cta">
            <Cta signedIn={signedIn} />
            <a className="fl-btn" href="#features">
              See how it works
            </a>
          </div>
          {!signedIn && (
            <p className="fl-hero-signin">
              Already have an account? <Link to="/signin">Sign in</Link>
            </p>
          )}
          <ul className="fl-proof">
            {(
              [
                [ShieldCheck, 'No ads or trackers'],
                [Smartphone, 'Installs on any device'],
                [WifiOff, 'Opens offline'],
              ] as const
            ).map(([Icon, text]) => (
              <li key={text}>
                <Icon size={17} aria-hidden /> {text}
              </li>
            ))}
          </ul>
        </div>
        <OpenFridge />
      </div>
    </section>
  );
}

const LIT = "Most wasted food is thrown out at home: 60% of it. That's 79 kg per person, every year. Not on purpose. It was just forgotten at the back of the fridge.";
const LIT_HI = new Set(['60%', '79', 'kg']);

function Problem() {
  const words = LIT.split(' ');
  const [litRef, lit] = useScrollLit<HTMLParagraphElement>(words.length);
  const [ref, inView] = useInView<HTMLUListElement>(0.4);
  const tonnes = useCountUp(1.05, inView, 1100);
  const share = useCountUp(60, inView, 1100);
  const kg = useCountUp(79, inView, 1100);
  const figs = [
    { big: `${tonnes.toFixed(2)} bn t`, text: 'of food wasted in 2022, a fifth of everything available to shoppers.' },
    { big: `${Math.round(share)}%`, text: 'of it in homes, more than shops and restaurants combined.' },
    { big: `${Math.round(kg)} kg`, text: 'per person, per year, at home, on average.' },
  ];
  return (
    <section className="fl-band" aria-labelledby="why-title">
      <div className="fl-wrap">
        <h2 id="why-title" className="sr-only">
          Why it matters
        </h2>
        <p ref={litRef} className="fl-lit">
          {words.map((w, i) => (
            <span key={i}>
              <span className={`w ${i < lit ? 'on' : ''} ${LIT_HI.has(w.replace(/[.,:]$/, '')) ? 'hi' : ''}`}>{w}</span>{' '}
            </span>
          ))}
        </p>
        <ul ref={ref} className="fl-figs">
          {figs.map((f) => (
            <li key={f.text} className="fl-fig fl-glass">
              <b>{f.big}</b>
              <p>{f.text}</p>
            </li>
          ))}
        </ul>
        <p className="fl-src">
          Source:{' '}
          <a href={SOURCE_URL} rel="noopener">
            UNEP Food Waste Index Report 2024
          </a>
        </p>
      </div>
    </section>
  );
}

/** Getting started: a three-panel strip. Each panel is a small lit scene with a speech bubble. */
function Steps({ signedIn }: { signedIn: boolean }) {
  const panels: Array<{ title: string; text: string; said: string; tint: string; art: ReactNode }> = [
    {
      title: 'Sign up',
      text: 'Email, password and three quick questions.',
      said: '"Email, password, done?"',
      tint: '#84dd63',
      art: (
        <svg width="104" height="132" viewBox="0 0 104 132" fill="none" stroke="#eef8f2" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="8" y="4" width="88" height="140" rx="16" fill="rgb(238 248 242 / .06)" />
          <path d="M40 16h24" />
          <rect x="22" y="44" width="60" height="12" rx="6" fill="#84dd63" stroke="none" />
          <rect x="22" y="66" width="60" height="12" rx="6" />
          <rect x="22" y="88" width="60" height="16" rx="8" fill="#eef8f2" stroke="none" />
        </svg>
      ),
    },
    {
      title: 'Scan a receipt',
      text: 'Check every line, then confirm.',
      said: '"Snap. All 14 items, sorted."',
      tint: '#ffd166',
      art: (
        <svg width="112" height="136" viewBox="0 0 112 136" fill="none" stroke="#eef8f2" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 6h80v124l-10-6-10 6-10-6-10 6-10-6-10 6-10-6-10 6z" fill="rgb(238 248 242 / .06)" />
          <path d="M30 30h52M30 46h36M30 62h46M30 78h30M30 94h42" />
          <path d="M4 58h104" stroke="#84dd63" strokeWidth="3" style={{ filter: 'drop-shadow(0 0 6px #84dd63)' }} />
        </svg>
      ),
    },
    {
      title: 'Use it up',
      text: 'Reminders, recipes, and a running "saved" total.',
      said: '"Spinach tonight, then."',
      tint: '#ff7a5c',
      art: (
        <svg width="150" height="100" viewBox="0 0 150 100" fill="none" stroke="#eef8f2" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="75" cy="72" rx="66" ry="22" fill="rgb(238 248 242 / .06)" />
          <path d="M30 68c8-24 82-24 90 0" fill="#84dd63" fillOpacity=".85" stroke="#84dd63" />
          <circle cx="60" cy="56" r="8" fill="#ff7a5c" stroke="none" />
          <circle cx="90" cy="54" r="7" fill="#ffd166" stroke="none" />
          <path d="M120 20c6 8 6 16 0 24M132 14c6 10 6 22 0 32" stroke="rgb(238 248 242 / .5)" />
        </svg>
      ),
    },
  ];
  return (
    <section className="fl-band fl-band-tight" aria-labelledby="steps-title">
      <div className="fl-wrap">
        <h2 id="steps-title" className="fl-h2">
          Three panels. One minute.
        </h2>
        <ol className="fl-strip fl-glass">
          {panels.map((p, i) => (
            <li key={p.title} className="fl-panel">
              <div className="fl-scene" style={{ '--c': p.tint } as CSSProperties}>
                <span className="fl-speech">{p.said}</span>
                <span aria-hidden>{p.art}</span>
              </div>
              <span className="fl-panel-n">Panel {i + 1}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
        <div className="fl-hero-cta">
          <Cta signedIn={signedIn} />
          <Link to="/guide" className="fl-btn">
            Read the full guide
          </Link>
        </div>
      </div>
    </section>
  );
}

const LANES: Array<Array<[LucideIcon, string, string]>> = [
  [
    [Search, 'Do I have it?', 'Check your kitchen from the store, even offline.'],
    [Undo2, 'Undo anything', 'Every change, AI or yours.'],
    [FileClock, 'Item history', 'What changed, when, and who.'],
    [Users, 'Shared kitchens', 'One live list for the household.'],
  ],
  [
    [Palette, '8 themes, 6 fonts', 'Dark green, Mono, bigger text.'],
    [Download, 'Export as CSV', 'Items and history, any time.'],
    [Smartphone, 'Installs like an app', 'Home screen, full screen, notifications.'],
    [Gauge, 'Fair daily limits', '40 scans and 60 AI requests a day.'],
  ],
];

function More() {
  return (
    <section className="fl-band fl-band-tight" aria-labelledby="more-title">
      <div className="fl-wrap">
        <h2 id="more-title" className="fl-h2">
          And the small things that make it stick.
        </h2>
      </div>
      <div className="fl-lanes">
        {LANES.map((lane, li) => (
          <ul key={li} className={`fl-lane ${li === 1 ? 'rev' : ''}`}>
            {/* Each lane is drawn twice so it can loop; the copy is hidden from screen readers. */}
            {[0, 1].map((copy) =>
              lane.map(([Icon, title, text]) => (
                <li key={`${copy}-${title}`} className={`fl-mc ${copy ? 'fl-dup' : ''}`} aria-hidden={copy ? true : undefined}>
                  <Icon size={24} aria-hidden />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              )),
            )}
          </ul>
        ))}
      </div>
    </section>
  );
}

function Trust() {
  const stages: Array<[LucideIcon, string, string, boolean?]> = [
    [Camera, 'AI reads', 'Structured output only, from a fixed schema.'],
    [ShieldCheck, 'Checked', 'Validated; text in photos is data, never orders.'],
    [Eye, 'You review', 'Every field previewed. Nothing saved yet.', true],
    [Lock, 'Saved together', 'One transaction. Your own edits stay locked.'],
    [Undo2, 'Undoable', 'Logged field by field. One tap reverts.'],
  ];
  return (
    <section className="fl-band fl-band-tight" aria-labelledby="trust-title">
      <div className="fl-wrap">
        <h2 id="trust-title" className="fl-h2">
          The AI never writes straight into your kitchen.
        </h2>
        <p className="fl-lede mt-4">Every change takes the same path, and you are the gate in the middle.</p>
        <div className="fl-pipe" role="list">
          <span className="fl-token" aria-hidden />
          {stages.map(([Icon, title, text, you]) => (
            <div key={title} role="listitem" className={`fl-stage ${you ? 'you' : ''}`}>
              <div className="fl-node" aria-hidden>
                <Icon size={30} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <ul className="fl-promises">
          <li className="fl-glass">
            <b>Private by default</b>Only you can see your kitchen.
          </li>
          <li className="fl-glass">
            <b>Photos expire</b>Deleted after 30 days.
          </li>
          <li className="fl-glass">
            <b>No delete button for the AI</b>It can't remove anything.
          </li>
          <li className="fl-glass">
            <b>Yours to take</b>CSV export, full account deletion.{' '}
            <Link to="/legal" className="font-semibold text-[var(--fl-text)] underline underline-offset-2">
              Legal
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}

const FAQ: Array<{ q: string; a: string }> = [
  { q: 'Is FridgeWise free?', a: "Yes. It's a beta built for a school AI competition, with no ads and no payments. Each account gets 40 scans and 60 AI requests a day." },
  { q: 'When do the daily limits reset?', a: 'At midnight in your timezone.' },
  { q: 'Why no notifications on my iPhone?', a: 'Add it to your Home Screen from Safari (iOS 16.4 or later), then turn on reminders in the installed app.' },
  { q: 'Does it work offline?', a: 'It opens offline with your last saved list. Scanning and AI need a connection.' },
  { q: 'Are the expiration dates exact?', a: 'Printed dates first, then USDA FoodKeeper, then an AI estimate. Trust the package and your senses.' },
  { q: 'Which devices does it work on?', a: 'Any modern browser on Android, iPhone and iPad, Windows, macOS and Linux. You can install it to your home screen or desktop like an app.' },
  {
    q: 'Which AI does it use?',
    a: 'Google Gemini, called only from the server, never from your browser. It reads receipts and labels, understands plain-language updates and suggests recipes. It never changes anything without your OK.',
  },
  {
    q: 'What happens to my data?',
    a: 'Only you can see your kitchen. Scan photos are deleted after 30 days, you can export everything as CSV, and deleting your account removes all of it. The Privacy Policy has the details.',
  },
];

function Faq() {
  return (
    <section className="fl-band fl-band-tight" id="faq" aria-labelledby="faq-title">
      <div className="fl-wrap fl-faq-grid">
        <div>
          <h2 id="faq-title" className="fl-h2">
            Questions, answered.
          </h2>
          <p className="fl-lede mt-4">
            More in the <Link to="/guide">guide</Link>.
          </p>
        </div>
        <div>
          {FAQ.map((f, i) => (
            <details key={f.q} className="fl-qa" open={i === 0}>
              <summary>
                {f.q}
                <Plus size={20} aria-hidden />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function StickyCta({ show, signedIn }: { show: boolean; signedIn: boolean }) {
  return (
    <div className="fl-sticky" aria-hidden={!show} data-testid="sticky-cta">
      <div>
        <p className="min-w-0">
          <strong>{signedIn ? 'Your kitchen is waiting' : 'Free, takes a minute'}</strong>
          <span>{signedIn ? 'Pick up where you left off.' : 'No ads. No payments.'}</span>
        </p>
        <Link to={signedIn ? '/' : '/signup'} className="fl-btn fl-btn-light fl-btn-sm shrink-0" tabIndex={show ? 0 : -1}>
          {signedIn ? 'Open app' : 'Start free'} <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </div>
  );
}

export function Home() {
  const { session } = useAuth();
  const signedIn = Boolean(session);
  const locale = typeof navigator !== 'undefined' ? navigator.language || 'en-US' : 'en-US';
  const { hash } = useLocation();
  const heroRef = useRef<HTMLElement | null>(null);
  const finalRef = useRef<HTMLElement | null>(null);
  const [heroVisible, setHeroVisible] = useState(true);
  const [finalVisible, setFinalVisible] = useState(false);

  useEffect(() => {
    document.title = 'FridgeWise: know what is in your fridge before you open it';
    return () => {
      document.title = 'FridgeWise';
    };
  }, []);

  // Links like /#calc from the other pages land on that section.
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }, [hash]);

  // Sticky sign-up bar on phones: shown once the hero is scrolled away, hidden at the final call to action.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === heroRef.current) setHeroVisible(e.isIntersecting);
        if (e.target === finalRef.current) setFinalVisible(e.isIntersecting);
      }
    });
    if (heroRef.current) io.observe(heroRef.current);
    if (finalRef.current) io.observe(finalRef.current);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <Hero signedIn={signedIn} heroRef={heroRef} />

      <Problem />

      <section className="fl-band fl-band-tight" id="features" aria-labelledby="feat-title">
        <div className="fl-wrap">
          <h2 id="feat-title" className="fl-h2">
            Four things it does while you're not looking.
          </h2>
          <Spotlights />
        </div>
      </section>

      <section className="fl-band fl-band-tight" id="calc" aria-labelledby="calc-title">
        <div className="fl-wrap">
          <h2 id="calc-title" className="fl-h2">
            What does the back of your fridge cost?
          </h2>
          <p className="fl-lede mt-4">Move the sliders. The money is your own estimate; the weight is the global household average.</p>
          <SavingsCalculator locale={locale} signedIn={signedIn} />
        </div>
      </section>

      <Steps signedIn={signedIn} />

      <More />

      <Trust />

      <Faq />

      <section ref={finalRef} className="fl-band fl-band-tight" aria-labelledby="final-title">
        <div className="fl-wrap">
          <div className="fl-final-in">
            <div>
              <h2 id="final-title">Close the door. FridgeWise remembers.</h2>
              <p className="fl-lede mt-4">Free, no ads, ready in a minute.</p>
              <div className="fl-hero-cta">
                <Cta signedIn={signedIn} label="Create your free account" />
                <Link to="/guide" className="fl-btn">
                  Read the guide
                </Link>
              </div>
            </div>
            <div className="fl-closing" aria-hidden>
              <div className="fl-door2" />
            </div>
          </div>
        </div>
      </section>

      <StickyCta show={!heroVisible && !finalVisible} signedIn={signedIn} />
    </>
  );
}
