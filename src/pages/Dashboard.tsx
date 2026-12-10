import { ClipboardCheck, Hand, Mail, Plus, Receipt, Refrigerator, ScanLine, Search, Sparkles, Users } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CommandBar } from '../components/CommandBar';
import { ItemGroup } from '../components/ItemRow';
import { useTour } from '../components/Tour';
import { EmptyState, FRESHNESS_ICON, FRESHNESS_LABEL, PageHeader, Spinner } from '../components/ui';
import { isDemoAccount } from '../lib/demo';
import { useOnline } from '../hooks/useOnline';
import { useUndo } from '../hooks/useUndo';
import { errorMessage, loadDemoData, recordUse, recordWaste } from '../lib/api';
import { CATEGORIES, CATEGORY_LABEL, LOCATION_LABEL, LOCATIONS } from '../lib/catalog';
import { formatDateTime, freshness } from '../lib/dates';
import { searchTokens } from '../lib/format';
import { supabase } from '../lib/supabase';
import { useAuth } from '../state/auth';
import { useItems } from '../state/items';
import { useKitchen } from '../state/kitchen';
import { useToast } from '../state/toast';
import type { Category, FoodItem, Freshness, StorageLocation } from '../types/app';

const SECTION_HELP: Record<Freshness, string> = {
  red: 'Expires today or has already expired',
  yellow: 'Expires in the next few days',
  green: 'Plenty of time',
};

// The lit edge of each shelf column and stat tile.
const SECTION_COLOR: Record<Freshness, string> = {
  red: 'var(--color-expired)',
  yellow: 'var(--color-lime)',
  green: 'var(--color-sprout)',
};

function groupByName(items: FoodItem[]): FoodItem[][] {
  const map = new Map<string, FoodItem[]>();
  for (const it of items) {
    const key = it.name.trim().toLowerCase();
    map.set(key, [...(map.get(key) ?? []), it]);
  }
  return [...map.values()];
}

export function Dashboard() {
  const { profile, today, locale, timeZone, user } = useAuth();
  const { items, loading, cachedAt, refresh } = useItems();
  const { active, invites } = useKitchen();
  const online = useOnline();
  const toast = useToast();
  const undo = useUndo();
  const [params] = useSearchParams();
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState<'all' | StorageLocation>('all');
  const [category, setCategory] = useState<'all' | Category>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingScans, setPendingScans] = useState(0);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const soonRef = useRef<HTMLElement>(null);
  const rdb = profile?.reminder_days_before ?? 2;

  useEffect(() => {
    void supabase
      .from('scans')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'needs_review')
      .then(({ count }) => setPendingScans(count ?? 0));
  }, []);

  // First visit: offer the explore tour once the list has loaded (it is skippable).
  const tour = useTour();
  const autoStartTour = tour?.autoStart;
  useEffect(() => {
    if (!loading && !params.get('status')) autoStartTour?.();
  }, [loading, params, autoStartTour]);

  // Opening a reminder notification lands on /?status=soon.
  useEffect(() => {
    if (params.get('status') === 'soon' && !loading) soonRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [params, loading]);

  const batchCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const it of items) m.set(it.name.trim().toLowerCase(), (m.get(it.name.trim().toLowerCase()) ?? 0) + 1);
    return m;
  }, [items]);

  const counts = useMemo(() => {
    const c = { red: 0, yellow: 0, green: 0 };
    for (const it of items) c[freshness(it.expiration_date, today, rdb)]++;
    return c;
  }, [items, today, rdb]);

  const sections = useMemo(() => {
    const tokens = searchTokens(query);
    const filtered = items.filter((it) => {
      if (location !== 'all' && it.storage_location !== location) return false;
      if (category !== 'all' && it.category !== category) return false;
      if (tokens.length) {
        const hay = searchTokens(`${it.name} ${it.brand ?? ''} ${CATEGORY_LABEL[it.category]}`).join(' ');
        if (!tokens.every((t) => hay.includes(t))) return false;
      }
      return true;
    });
    const by: Record<Freshness, FoodItem[]> = { red: [], yellow: [], green: [] };
    for (const it of filtered) by[freshness(it.expiration_date, today, rdb)].push(it);
    return (['red', 'yellow', 'green'] as const).map((status) => ({ status, groups: groupByName(by[status]), count: by[status].length }));
  }, [items, query, location, category, today, rdb]);
  const firstSection = sections.find((s) => s.count > 0)?.status;

  async function quick(item: FoodItem, kind: 'used' | 'tossed') {
    setBusyId(item.id);
    try {
      const res = kind === 'used' ? await recordUse(item.id) : await recordWaste(item.id);
      await refresh();
      toast.show(kind === 'used' ? `Nice! ${item.name} marked as used.` : `${item.name} marked as tossed.`, {
        tone: 'success',
        action: { label: 'Undo', onClick: () => undo(res.batch_id) },
      });
    } catch (err) {
      toast.show(errorMessage(err), { tone: 'error' });
    } finally {
      setBusyId(null);
    }
  }

  async function demo() {
    setLoadingDemo(true);
    try {
      const r = await loadDemoData();
      await refresh();
      toast.show(`Loaded ${r.active_items} demo items and some history for Stats.`, { tone: 'success' });
    } catch (err) {
      toast.show(errorMessage(err), { tone: 'error' });
    } finally {
      setLoadingDemo(false);
    }
  }

  const greeting = active ? active.name : profile?.display_name ? `Hi, ${profile.display_name}` : 'Your kitchen';
  const others = active ? Math.max(active.member_count - 1, 0) : 0;
  const filtersActive = query || location !== 'all' || category !== 'all';

  return (
    <div className="space-y-5">
      <PageHeader
        title={greeting}
        icon={active ? <Users size={24} /> : profile?.display_name ? <Hand size={24} data-anim="wave-once" /> : <Refrigerator size={24} />}
        subtitle={
          <>
            {active && (
              <span className="mb-1 block text-sm font-semibold">
                Shared kitchen · you and {others} {others === 1 ? 'other person' : 'others'} see the same list
              </span>
            )}
            {items.length === 0 && !loading && <span data-tour="summary">Add food to start tracking it.</span>}
          </>
        }
        actions={
          <>
            <Link to="/scan" className="btn btn-primary" data-tour="scan">
              <ScanLine size={18} aria-hidden data-anim="pop" /> Scan
            </Link>
            <Link to="/add" className="btn btn-secondary" data-tour="add">
              <Plus size={18} aria-hidden data-anim="turn" /> Add item
            </Link>
          </>
        }
      />

      {!(items.length === 0 && !loading) && (
        <ul className="fl-stats" data-tour="summary" aria-label="Your kitchen at a glance">
          {(
            [
              [counts.red, 'to use today', SECTION_COLOR.red],
              [counts.yellow, 'to use soon', SECTION_COLOR.yellow],
              [counts.green, 'fresh', SECTION_COLOR.green],
              [items.length, items.length === 1 ? 'item in the kitchen' : 'items in the kitchen', undefined],
            ] as const
          ).map(([n, label, c]) => (
            <li key={label} className="fl-stat" style={c ? ({ '--c': c } as CSSProperties) : undefined}>
              <b>{n}</b> <span>{label}</span>
            </li>
          ))}
        </ul>
      )}

      {cachedAt && (
        <p className="rounded-xl bg-tint px-3 py-2 text-sm text-fg-2">Showing your list as of {formatDateTime(cachedAt, locale, timeZone)}.</p>
      )}

      {invites.length > 0 && (
        <Link to="/households" className="card flex items-center gap-3 border-l-4 border-l-lime px-4 py-3 font-semibold hover:bg-tint">
          <Mail size={20} aria-hidden data-anim="wiggle-once" />
          <span className="min-w-0 [overflow-wrap:anywhere]">
            {invites.length === 1
              ? `${invites[0].invited_by_name ?? invites[0].invited_by_email ?? 'Someone'} invited you to ${invites[0].household_name}`
              : `You have ${invites.length} household invites`}
          </span>
          <span className="ml-auto shrink-0 text-sm text-fg-2 underline underline-offset-2">View</span>
        </Link>
      )}

      {pendingScans > 0 && online && (
        <Link to="/scan" className="card flex items-center gap-3 px-4 py-3 font-semibold hover:bg-tint">
          <ClipboardCheck size={20} aria-hidden data-anim="pop" />
          {pendingScans === 1 ? '1 scan is waiting for your review' : `${pendingScans} scans are waiting for your review`}
        </Link>
      )}

      <div data-tour="command">
        {/* Keyed by kitchen: a pending question or proposal belongs to the kitchen it was asked in. */}
        <CommandBar key={active?.id ?? 'own'} locale={locale} />
      </div>

      {loading && items.length === 0 ? (
        <div className="flex justify-center py-16">
          <Spinner label="Loading your food" size={28} />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Refrigerator size={40} />}
          title={active ? `Nothing in ${active.name} yet` : 'Nothing tracked yet'}
          actions={
            <>
              <Link to="/scan?type=receipt" className="btn btn-primary">
                <Receipt size={18} aria-hidden data-anim="wiggle" /> Scan a receipt
              </Link>
              <Link to="/add" className="btn btn-secondary">
                <Plus size={18} aria-hidden data-anim="turn" /> Add by hand
              </Link>
              {isDemoAccount(user) && (
                <button type="button" className="btn btn-secondary" onClick={() => void demo()} disabled={loadingDemo || !online}>
                  {loadingDemo ? <Spinner label="Loading demo" /> : <Sparkles size={18} aria-hidden data-anim="pop" />} Load demo data
                </button>
              )}
            </>
          }
        >
          {active
            ? 'Scan or add food here and everyone in the household will see it.'
            : 'Snap a grocery receipt or a single product and FridgeWise fills in the details and expiration dates for you.'}
        </EmptyState>
      ) : (
        <>
          <div className="flex flex-col gap-3 md:flex-row md:items-center" data-tour="filters">
            <div className="relative md:w-72">
              <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-3" aria-hidden />
              <label htmlFor="dash-search" className="sr-only">
                Search your food
              </label>
              <input
                id="dash-search"
                type="search"
                className="input pl-10"
                placeholder="Search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="group" aria-label="Filter by location">
              <button type="button" className="chip" aria-pressed={location === 'all'} onClick={() => setLocation('all')}>
                All
              </button>
              {LOCATIONS.map((l) => (
                <button key={l} type="button" className="chip" aria-pressed={location === l} onClick={() => setLocation(l)}>
                  {LOCATION_LABEL[l]}
                </button>
              ))}
            </div>
            <div className="md:ml-auto md:w-52">
              <label htmlFor="dash-category" className="sr-only">
                Filter by category
              </label>
              <select id="dash-category" className="input" value={category} onChange={(e) => setCategory(e.target.value as 'all' | Category)}>
                <option value="all">All categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABEL[c]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {sections.every((s) => s.count === 0) && filtersActive && (
            <p className="py-8 text-center text-fg-2">No items match these filters.</p>
          )}

          {/* Lit shelf columns: side by side when the list area is wide, stacked below that. */}
          <div className="fl-shelves-wrap">
            <div className="fl-shelves cols" style={{ '--cols': sections.filter((x) => x.count > 0).length } as CSSProperties}>
              {sections.map(({ status, groups, count }, index) =>
                count === 0 ? null : (
                  <section
                    key={status}
                    ref={status === 'yellow' ? soonRef : undefined}
                    aria-labelledby={`section-${status}`}
                    className="fl-shelfcol animate-rise"
                    style={{ animationDelay: `${index * 90}ms`, '--c': SECTION_COLOR[status] } as CSSProperties}
                  >
                    <header className="border-b border-line px-4 pb-3 pt-4" data-tour={status === firstSection ? 'lists' : undefined}>
                      <h2 id={`section-${status}`} className="fl-display flex items-center gap-2 text-lg font-bold">
                        {(() => {
                          const Icon = FRESHNESS_ICON[status];
                          return <Icon size={20} aria-hidden data-anim={status === 'red' ? 'ring-loop' : undefined} />;
                        })()}
                        {FRESHNESS_LABEL[status]} <span className="n ml-auto">{count}</span>
                      </h2>
                      <p className="mt-0.5 text-sm text-fg-2">{SECTION_HELP[status]}</p>
                    </header>
                    <ul className="divide-y divide-line">
                      {groups.map((g) => (
                        <ItemGroup
                          key={g[0].id}
                          items={g}
                          batchTotal={batchCounts.get(g[0].name.trim().toLowerCase()) ?? g.length}
                          today={today}
                          reminderDaysBefore={rdb}
                          locale={locale}
                          busy={busyId !== null || !online}
                          onUsed={(it) => void quick(it, 'used')}
                          onTossed={(it) => void quick(it, 'tossed')}
                        />
                      ))}
                    </ul>
                  </section>
                ),
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
