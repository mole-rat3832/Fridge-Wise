import { ArrowRight, BellRing, BookOpen, ChartColumn, ChefHat, Compass, Download, Gauge, Lightbulb, MessageSquareText, Palette, Plus, ScanLine, Search, Target, UserRound, Users } from 'lucide-react';
import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTour } from '../components/Tour';
import { spotlight } from '../hooks/useFridgeLight';
import { useAuth } from '../state/auth';

// "How to use FridgeWise": the purpose of the app and a step-by-step guide for new users.
// Public, and shown inside the app (with a Take the tour button) when signed in.
interface GuideStep {
  id: string;
  icon: ReactNode;
  title: string;
  children: ReactNode;
  demo?: ReactNode;
  tip?: ReactNode;
  wide?: boolean;
}

/** A small, non-interactive picture of part of the app. */
function Demo({ children, label, className = 'fl-mock' }: { children: ReactNode; label: string; className?: string }) {
  return (
    <figure className={className} aria-label={label}>
      <div aria-hidden className="pointer-events-none select-none">
        {children}
      </div>
    </figure>
  );
}

function SetupDemo() {
  return (
    <Demo label="Example: the three setup questions">
      {[
        ['Household size', '2'],
        ['Timezone', 'From this device'],
        ['Reminders', 'On'],
      ].map(([q, a]) => (
        <div key={q} className="fl-mrow">
          <span>{q}</span>
          <span />
          <span />
          <span className="fl-mute">{a}</span>
        </div>
      ))}
    </Demo>
  );
}

function ScanDemo() {
  return (
    <Demo label="Example: reviewing the lines found on a receipt">
      <div className="fl-mrow">
        <span>Whole milk</span>
        <span />
        <span />
        <span className="fl-mute">Oct 20</span>
      </div>
      <div className="fl-mrow">
        <span>Baby spinach</span>
        <span />
        <span className="fl-new fl-new-soon">Check this</span>
        <span className="fl-mute">Oct 18</span>
      </div>
      <div className="fl-mrow">
        <span className="fl-mute">Paper bag</span>
        <span />
        <span />
        <span className="fl-mute">unchecked</span>
      </div>
    </Demo>
  );
}

function ListDemo() {
  // Not <Demo>: .fl-lists styles its direct children, so each row is hidden from screen readers itself.
  return (
    <figure className="fl-lists" aria-label="Example: the three freshness groups">
      {(
        [
          ['Use today', 'var(--fl-today)', 3],
          ['Use soon', 'var(--fl-soon)', 4],
          ['Fresh', 'var(--fl-fresh)', 9],
        ] as const
      ).map(([label, c, n]) => (
        <div key={label} aria-hidden style={{ '--c': c } as CSSProperties}>
          <i />
          {label}
          <small>{n}</small>
        </div>
      ))}
    </figure>
  );
}

function CommandDemo() {
  return (
    <Demo label="Example: a plain-language update and its preview" className="fl-mock fl-chat">
      <p className="fl-bub me">I used half the milk and moved the chicken to the freezer</p>
      <p className="fl-bub ai">Milk: 1 L → 0.5 L. Chicken thighs: Fridge → Freezer, keeps until Jan 12. Confirm?</p>
    </Demo>
  );
}

function ChefDemo() {
  return (
    <Demo label="Example: what you tell the AI chef">
      <div className="fl-chips">
        <span className="fl-chip on">Spinach</span>
        <span className="fl-chip on">Chicken</span>
        <span className="fl-chip">Something warm</span>
        <span className="fl-chip">2 people</span>
        <span className="fl-chip">No nuts</span>
      </div>
    </Demo>
  );
}

function ShoppingDemo() {
  return (
    <Demo label="Example: checking whether peanut butter is already at home">
      <div className="fl-mrow">
        <span className="inline-flex items-center gap-2">
          <Search size={16} /> peanut butter
        </span>
        <span />
        <span />
        <span className="fl-new">Yes, 1 jar</span>
      </div>
      <div className="fl-mrow">
        <span className="fl-mute">Pantry · opened Nov 2</span>
        <span />
        <span />
        <span className="fl-mute">works offline</span>
      </div>
    </Demo>
  );
}

function KitchenDemo() {
  return (
    <Demo label="Example: the Kitchen picker">
      <div className="fl-chips">
        <span className="fl-chip on">My kitchen</span>
        <span className="fl-chip">Our flat</span>
      </div>
    </Demo>
  );
}

function ReminderDemo() {
  // Same wording as the real notification (supabase/functions/send-reminders).
  return (
    <Demo label="Example: a reminder notification">
      <div className="fl-notif">
        <img src="/brand/logo-128.png" alt="" width={36} height={36} />
        <span>
          <b>1 item to use today</b>
          Greek yogurt (today), Baby spinach (tomorrow), Whole milk (in 2 days)
        </span>
      </div>
    </Demo>
  );
}

function LimitsDemo() {
  return (
    <Demo label="Example: the daily limit bars">
      {(
        [
          ['Scans', 40, 31],
          ['AI requests', 60, 52],
        ] as const
      ).map(([what, max, left]) => (
        <div key={what} className="fl-limit">
          <span>{what}</span>
          <span className="fl-limit-bar">
            <i style={{ '--w': `${(left / max) * 100}%` } as CSSProperties} />
          </span>
          <span className="fl-mute">
            {left} of {max} left
          </span>
        </div>
      ))}
    </Demo>
  );
}

const STEPS: GuideStep[] = [
  {
    id: 'setup',
    icon: <UserRound size={22} />,
    title: 'Create your account',
    demo: <SetupDemo />,
    children: (
      <>
        Sign up with your email and a password. FridgeWise then asks three quick things: how many people live with you, your timezone (so "today" and reminder
        times are right) and whether you want reminders.
      </>
    ),
  },
  {
    id: 'add',
    icon: <ScanLine size={22} />,
    title: 'Add your food',
    children: (
      <>
        Tap <strong>Scan</strong> and choose <strong>Receipt</strong> or <strong>Product</strong>, then take or upload a photo. In a few seconds the AI lists
        what it found, with an expiration date for each item. Nothing is saved yet: check the lines, fix anything that is wrong, and tap{' '}
        <strong>Confirm</strong>. No receipt? Use <strong>Add item</strong> to type food in by hand.
      </>
    ),
    demo: <ScanDemo />,
    tip: 'Fields the AI is unsure about are outlined and say "Check this". Lines that are not food, like bags and tax, start unchecked. For the best results, lay the receipt flat in good light.',
  },
  {
    id: 'use-first',
    icon: <Target size={22} />,
    title: 'See what to use first',
    children: (
      <>
        Home sorts everything into <strong>Use today</strong>, <strong>Use soon</strong> and <strong>Fresh</strong>. When something is eaten, tap{' '}
        <strong>Used</strong>; if it went bad, tap <strong>Tossed</strong>. Made a mistake? Every action shows an <strong>Undo</strong> button. Use search and
        the location filters to find things fast, and tap an item to edit it or see its history.
      </>
    ),
    demo: <ListDemo />,
  },
  {
    id: 'command',
    icon: <MessageSquareText size={22} />,
    title: 'Tell FridgeWise what happened',
    children: (
      <>
        Instead of editing items one by one, type (or tap the microphone and say) what happened, like "I used half the milk", "moved the chicken to the freezer"
        or "threw out the spinach". You get a preview of every change; nothing happens until you confirm, and you can undo it afterwards.
      </>
    ),
    demo: <CommandDemo />,
    tip: 'Moving food to the freezer or opening it updates its expiration date automatically. Dates you set yourself are never changed by the AI.',
  },
  {
    id: 'recipes',
    icon: <ChefHat size={22} />,
    title: 'Cook what is expiring',
    demo: <ChefDemo />,
    children: (
      <>
        Open <strong>Recipes</strong> and chat with the AI chef first: tell it what you feel like, any diet or allergies, how much time you have and how many
        people are eating. Then tap <strong>Generate ideas</strong> for three recipes built around the food that expires soonest. After cooking, tap{' '}
        <strong>I made this</strong> to update the ingredients you used.
      </>
    ),
  },
  {
    id: 'shopping',
    icon: <Search size={22} />,
    title: 'Check before you buy',
    demo: <ShoppingDemo />,
    children: (
      <>
        At the store, open <strong>Do I have it?</strong> and type an item to see if it is already at home, how much is left and when it expires. It works
        offline from your last saved list.
      </>
    ),
  },
  {
    id: 'households',
    icon: <Users size={22} />,
    title: 'Share a kitchen with your household',
    demo: <KitchenDemo />,
    children: (
      <>
        Open <strong>Households</strong> (in the sidebar, or <strong>Settings → Households</strong> on phones), give your household a name and invite the people
        you live with by email. Once they join, everyone sees the same food list: anything one of you scans, adds or uses up shows up for the others right
        away. Switch between <strong>My kitchen</strong> and your households with the <strong>Kitchen</strong> picker at the top.
      </>
    ),
    tip: 'Creating a household and each invite need a quick security check. Your photos, recipe ideas and daily AI limits stay yours, and you can leave a household at any time.',
  },
  {
    id: 'reminders',
    icon: <BellRing size={22} />,
    title: 'Get a reminder before food expires',
    demo: <ReminderDemo />,
    children: (
      <>
        In <strong>Settings → Reminders</strong>, turn on notifications and pick how many days ahead to be warned. You get one grouped notification in your
        morning, never a flood.
      </>
    ),
    tip: 'On iPhone and iPad (iOS 16.4 or later), add FridgeWise to your Home Screen first, then turn on reminders from the installed app. Apple only allows notifications there.',
  },
  {
    id: 'stats',
    icon: <ChartColumn size={22} />,
    title: 'See what you saved',
    children: (
      <>
        <strong>Stats</strong> shows how much food you used versus threw away, and the money saved versus wasted, by week and all-time. Every Used and Tossed
        tap counts.
      </>
    ),
  },
  {
    id: 'appearance',
    icon: <Palette size={22} />,
    title: 'Make it yours',
    children: (
      <>
        In <strong>Settings → Appearance</strong>, choose light or dark, an accent color, larger text, high contrast, square corners, or turn off animations.
        You can also export your data as CSV or delete your account there.
      </>
    ),
  },
  {
    id: 'limits',
    icon: <Gauge size={22} />,
    title: 'Know your daily AI limits',
    demo: <LimitsDemo />,
    wide: true,
    children: (
      <>
        Each account gets <strong>40 scans</strong> and <strong>60 AI requests</strong> (plain-language updates, recipe chats and ideas) per day. The bars at
        the bottom of the sidebar, and in Settings on phones, show how many you have left. Hover over a bar to see the reset time: midnight in your timezone.
      </>
    ),
  },
];

export function Guide() {
  const { session, profile } = useAuth();
  const inApp = Boolean(session && profile?.onboarded_at);
  const tour = useTour();
  const canTour = inApp && tour !== null;
  useEffect(() => {
    document.title = 'How to use FridgeWise';
    return () => {
      document.title = 'FridgeWise';
    };
  }, []);

  // Public: full-width Fridge Light page. In the app: the same cards inside the app's own column.
  const wrap = inApp ? 'mx-auto max-w-5xl' : 'fl-wrap';

  return (
    <>
      <section className={`fl-page-head${inApp ? ' fl-page-head-app' : ''}`}>
        <div className={wrap}>
          <span className="fl-kicker">
            <BookOpen size={18} aria-hidden data-anim="wiggle" /> Three-minute read
          </span>
          <h1>How to use FridgeWise</h1>
          <p className="fl-lede">A step-by-step guide for new users. It takes about three minutes to read.</p>
        </div>
      </section>

      <div className={`${wrap} fl-page-body`}>
        <div className="fl-g-intro">
          <section className="fl-glass fl-g-card" aria-labelledby="purpose-title">
            <h2 id="purpose-title">
              <Lightbulb size={20} aria-hidden /> What FridgeWise is for
            </h2>
            <p>
              About 60% of the food that gets wasted is thrown away at home, usually because it was forgotten until it went bad. FridgeWise keeps a list of the
              food you have, tells you what to use first, reminds you before it expires and suggests what to cook with it. The AI does the typing for you, but it
              never changes anything without your OK.
            </p>
          </section>

          <section className="fl-glass fl-g-card fl-g-tour" aria-labelledby="tour-title">
            <h2 id="tour-title">
              <Compass size={20} aria-hidden /> {canTour ? 'Rather look around?' : 'Want to try it?'}
            </h2>
            <p>
              {canTour
                ? 'The explore tour highlights each part of the app and explains what it does. Skip any step.'
                : 'Create a free account and an explore tour shows you around the app the first time you open it.'}
            </p>
            {canTour ? (
              <button type="button" className="fl-btn fl-btn-light" onClick={() => tour?.start()}>
                <Compass size={18} aria-hidden data-anim="spin" /> Take the tour
              </button>
            ) : (
              <Link to={session ? '/' : '/signup'} className="fl-btn fl-btn-light">
                {session ? 'Open the app' : 'Create an account'} <ArrowRight size={18} aria-hidden data-anim="nudge" />
              </Link>
            )}
          </section>
        </div>

        <nav aria-label="Steps in this guide">
          <ol className="fl-steps-nav">
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>
                  <span className="fl-n" aria-hidden>
                    {i + 1}
                  </span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <ol className="fl-g-grid">
          {STEPS.map((s, i) => (
            <li key={s.id} id={s.id} className={`fl-spot${s.wide ? ' fl-wide' : ''}`} {...spotlight()}>
              <span className="fl-spot-k">
                <span aria-hidden className="inline-flex">
                  {s.icon}
                </span>
                Step {i + 1}
              </span>
              <h2>
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h2>
              <p>{s.children}</p>
              {s.tip && (
                <p className="fl-tip">
                  <Lightbulb size={16} aria-hidden />
                  <span>{s.tip}</span>
                </p>
              )}
              {s.demo}
            </li>
          ))}
        </ol>

        <section className="fl-spot fl-g-install" aria-labelledby="install-title" {...spotlight()}>
          <span className="fl-spot-k">
            <Download size={20} aria-hidden /> Install
          </span>
          <h2 id="install-title">Install FridgeWise</h2>
          <p>It works in the browser, but installing it gives you an app icon, a full-screen window and (on iPhone) notifications.</p>
          <dl className="fl-three">
            {[
              { d: 'iPhone and iPad', t: 'In Safari, tap Share, then Add to Home Screen.' },
              { d: 'Android', t: 'In Chrome, open the ⋮ menu and tap Install app (or Add to Home screen).' },
              { d: 'Computer', t: 'In Chrome or Edge, click the install icon at the right of the address bar.' },
            ].map((x) => (
              <div key={x.d} className="fl-glass">
                <dt>{x.d}</dt>
                <dd>{x.t}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="fl-g-cta">
          {session ? (
            <>
              <Link to="/scan?type=receipt" className="fl-btn fl-btn-light">
                <ScanLine size={18} aria-hidden data-anim="pop" /> Scan a receipt
              </Link>
              <Link to="/add" className="fl-btn">
                <Plus size={18} aria-hidden data-anim="turn" /> Add an item
              </Link>
            </>
          ) : (
            <>
              <Link to="/signup" className="fl-btn fl-btn-light">
                Create your free account <ArrowRight size={18} aria-hidden data-anim="nudge" />
              </Link>
              <Link to="/" className="fl-btn">
                Back to the homepage
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
