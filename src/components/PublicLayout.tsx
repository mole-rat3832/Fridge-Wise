import { ArrowRight, Code, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../state/auth';
import { OfflineBanner } from './AppShell';

const REPO_URL = 'https://github.com/mole-rat3832/Fridge-Wise';

/** The FridgeWise mark and name, as in the header pill and the footer. */
export function FlBrand() {
  return (
    <>
      <img src="/brand/logo-128.png" width={26} height={26} alt="" />
      <span>FridgeWise</span>
    </>
  );
}

/**
 * Header and footer for the pages anyone can open: the homepage, the guide and the legal pages.
 * Fridge Light: a floating glass pill over the page, and a footer under a giant outlined wordmark.
 */
export function PublicLayout({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const { pathname } = useLocation();
  const onHome = pathname === '/' || pathname === '/about';
  // Section links go to the homepage sections; on the homepage itself they just scroll.
  const homeLink = (hash: string) => (onHome ? { pathname, hash } : { pathname: '/', hash });

  return (
    <div className="fl fl-page flex min-h-dvh flex-col">
      <OfflineBanner />
      <header className="fl-top">
        <div className="fl-top-in">
          <Link to="/" className="fl-brand" aria-label="FridgeWise home">
            <FlBrand />
          </Link>
          <nav aria-label="Site" className="fl-nav">
            <Link to={homeLink('#features')}>Features</Link>
            <Link to={homeLink('#calc')}>Calculator</Link>
            <NavLink to="/guide">Guide</NavLink>
            <NavLink to="/legal">Legal</NavLink>
          </nav>
          {session ? (
            <Link to="/" className="fl-btn fl-btn-light">
              Open app <ArrowRight size={16} aria-hidden />
            </Link>
          ) : (
            <>
              <Link to="/signin" className="fl-signin">
                Sign in
              </Link>
              <Link to="/signup" className="fl-btn fl-btn-light">
                Start free
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="fl-foot">
        <div className="fl-wrap">
          <div className="fl-foot-grid">
            <div>
              <Link to="/" className="fl-brand" aria-label="FridgeWise home">
                <FlBrand />
              </Link>
              <p>
                Built for a school AI competition. FridgeWise is in beta, so features may change. Shelf-life data from USDA FoodKeeper; always trust the package and your
                senses.
              </p>
            </div>
            <nav aria-labelledby="foot-product">
              <h2 id="foot-product">Product</h2>
              <ul>
                <li>
                  <Link to="/guide">How to use FridgeWise</Link>
                </li>
                <li>
                  <Link to="/signup">Create an account</Link>
                </li>
                <li>
                  <Link to="/signin">Sign in</Link>
                </li>
              </ul>
            </nav>
            <nav aria-labelledby="foot-legal">
              <h2 id="foot-legal">Legal</h2>
              <ul>
                <li>
                  <Link to="/legal">Legal overview</Link>
                </li>
                <li>
                  <Link to="/privacy">Privacy Policy</Link>
                </li>
                <li>
                  <Link to="/terms">Terms of Service</Link>
                </li>
                <li>
                  <Link to="/eula">EULA</Link>
                </li>
              </ul>
            </nav>
            <nav aria-labelledby="foot-source">
              <h2 id="foot-source">Open source</h2>
              <ul>
                <li>
                  <a href={REPO_URL} rel="noopener">
                    <Code size={15} aria-hidden /> Source code (MIT)
                  </a>
                </li>
                <li>
                  <a href={`${REPO_URL}/security/policy`} rel="noopener">
                    <ShieldCheck size={15} aria-hidden /> Security
                  </a>
                </li>
              </ul>
            </nav>
          </div>
          <div className="fl-wordmark" aria-hidden>
            FridgeWise
          </div>
          <div className="fl-foot-line">
            <span>© 2026 FridgeWise · A student project</span>
            <span>Made for the back of the fridge.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
