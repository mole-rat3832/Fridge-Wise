import { ArrowRight, Code, Download, FileText, Gavel, ShieldCheck, Trash, WifiOff, type LucideIcon } from 'lucide-react';
import { useEffect, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { spotlight } from '../hooks/useFridgeLight';
import { UPDATED } from '../lib/legal';
import { useAuth } from '../state/auth';

// /legal: the three documents in one place, how long each kind of data is kept, and what you can do
// about it. Every fact here comes from the Privacy Policy, Terms of Service and EULA (pages/Legal.tsx);
// the bullets are the documents' own section titles.
const REPO = 'https://github.com/mole-rat3832/Fridge-Wise';

const DOCS: Array<{ to: string; title: string; icon: LucideIcon; covers: string[]; go: string }> = [
  { to: '/privacy', title: 'Privacy Policy', icon: ShieldCheck, covers: ['What we collect', 'AI processing with Google Gemini', 'How long we keep it'], go: 'Read the policy' },
  { to: '/terms', title: 'Terms of Service', icon: Gavel, covers: ['Your account', 'Food safety, health and AI', 'Limits, price and availability'], go: 'Read the terms' },
  { to: '/eula', title: 'EULA', icon: FileText, covers: ['License', 'Open source', 'Restrictions'], go: 'Read the EULA' },
];

// Timed retention from the Privacy Policy, on a 0 to 35 day axis.
const AXIS_DAYS = 35;
const TIMED: Array<[string, number]> = [
  ['Unsaved recipe ideas', 14],
  ['Scan photos', 30],
  ['Household invites, at most', 30],
  ['Daily limit counters', 35],
];

export function LegalHub() {
  const { session } = useAuth();
  useEffect(() => {
    document.title = 'Legal · FridgeWise';
    return () => {
      document.title = 'FridgeWise';
    };
  }, []);

  // Signed in: straight to the controls in Settings. Otherwise sign in first.
  const settings = (hash: string) => (session ? `/settings#${hash}` : '/signin');

  return (
    <>
      <section className="fl-page-head">
        <div className="fl-wrap">
          <span className="fl-kicker">Updated {UPDATED}</span>
          <h1>Legal, with the lights on.</h1>
          <p className="fl-lede">Three documents. What each covers, how long your data is kept, and what you can do about it.</p>
        </div>
      </section>

      <div className="fl-wrap fl-page-body">
        <ul className="fl-ldocs">
          {DOCS.map((d) => (
            <li key={d.to}>
              <Link to={d.to} className="fl-ldoc" {...spotlight()}>
                <span className="ic" aria-hidden>
                  <d.icon size={24} />
                </span>
                <h2>{d.title}</h2>
                <ul aria-label="Covers, among other things">
                  {d.covers.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                <span className="go">
                  {d.go} <ArrowRight size={18} aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="fl-h2s mt-20">How long we keep things.</h2>
        <div className="fl-life fl-glass">
          <div className="fl-life-axis" aria-hidden>
            <span />
            <div>
              {[0, 7, 14, 21, 28, 35].map((d) => (
                <span key={d}>{d === 7 ? '7 days' : d}</span>
              ))}
            </div>
            <span />
          </div>
          <ul className="m-0 list-none p-0">
            {TIMED.map(([what, days]) => (
              <li key={what} className="fl-life-row">
                <span>{what}</span>
                <div className="fl-track" aria-hidden>
                  <i style={{ '--w': `${(days / AXIS_DAYS) * 100}%` } as CSSProperties} />
                </div>
                <b>{days} days</b>
              </li>
            ))}
            <li className="fl-life-row">
              <span>Items, history and saved recipes</span>
              <div className="fl-track inf" aria-hidden>
                <i />
              </div>
              <b>Your call</b>
            </li>
          </ul>
        </div>
        <p className="fl-src">
          Everything else, from your account to the offline copy on your device, is in the{' '}
          <Link to="/privacy#retention">full table in the Privacy Policy</Link>.
        </p>

        <h2 className="fl-h2s mt-16">What you can do about it.</h2>
        <ul className="fl-ctrl">
          <li className="fl-glass">
            <Download size={22} aria-hidden />
            Export your items and change history as CSV files.
            <Link to={settings('your-data')}>{session ? 'Export in Settings' : 'Sign in to export'}</Link>
          </li>
          <li className="fl-glass">
            <Trash size={22} aria-hidden />
            Delete your account and everything in it.
            <Link to={settings('account')}>{session ? 'Delete in Settings' : 'Sign in to delete'}</Link>
          </li>
          <li className="fl-glass">
            <WifiOff size={22} aria-hidden />
            Signing out removes the offline copy of your kitchen from that browser.
          </li>
          <li className="fl-glass">
            <Code size={22} aria-hidden />
            The source is MIT licensed. Report security problems privately.
            <a href={`${REPO}/security/policy`} rel="noopener">
              Security policy
            </a>
          </li>
        </ul>
      </div>
    </>
  );
}
