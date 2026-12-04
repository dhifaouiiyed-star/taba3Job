import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ApplicationDrawer from '../components/ApplicationDrawer';
import Icon from '../components/Icon';
import LineMap from '../components/LineMap';
import Masthead from '../components/Masthead';
import TicketCard from '../components/TicketCard';
import Toolbar from '../components/Toolbar';
import {
  fetchApplications,
  fetchStats,
  resetFilters,
  selectApplications,
  setFilter,
} from '../features/applications/applicationsSlice';
import { selectUser } from '../features/auth/authSlice';
import { openDrawer } from '../features/ui/uiSlice';
import { STATUS_META, TYPE_META } from '../lib/constants';

function Figure({ label, value, accent }) {
  return (
    <div className="border-l-2 border-ink pl-4">
      <p className="label-mono">{label}</p>
      <p className={`mt-1 font-display text-5xl leading-none ${accent ? 'text-signal' : ''}`}>{value}</p>
    </div>
  );
}

function Hero({ stats, name }) {
  const { status, total } = stats;
  const sent = total - status.wishlist;
  const responded = status.interview + status.offer;
  const rate = sent > 0 ? Math.round((responded / sent) * 100) : 0;
  const first = name?.split(/\s+/)[0];

  return (
    <section className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
      <div>
        <p className="label-mono">Departures board{first ? ` / ${first}` : ''}</p>
        <h1 className="mt-3 font-display text-[clamp(3rem,8vw,6.5rem)] leading-[0.88] tracking-tight text-balance">
          {total} {total === 1 ? 'application' : 'applications'} <em className="text-signal">on the line.</em>
        </h1>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Figure label="In motion" value={status.applied + status.interview} />
        <Figure label="Interview rate" value={`${rate}%`} />
        <Figure label="Offers" value={status.offer} accent={status.offer > 0} />
      </div>
    </section>
  );
}

function Skeleton() {
  return (
    <div className="grid gap-7 md:grid-cols-2 2xl:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-60 animate-pulse border-2 border-ink/15 bg-paper-light/60" />
      ))}
    </div>
  );
}

function EmptyState({ filtered, onNew, onReset }) {
  return (
    <div className="flex flex-col items-start gap-6 border-2 border-dashed border-ink/40 px-6 py-14 sm:px-12">
      <p className="label-mono">{filtered ? 'No match' : 'Nothing scheduled'}</p>
      <h2 className="font-display text-5xl leading-none sm:text-6xl">
        {filtered ? (
          <>
            No tickets <em>at this stop.</em>
          </>
        ) : (
          <>
            The line is <em className="text-signal">empty.</em>
          </>
        )}
      </h2>
      <p className="max-w-lg text-ink-soft">
        {filtered
          ? 'Try another station, type or search term.'
          : 'Add the first job or internship you are eyeing, with its link and description, then move it along as things happen.'}
      </p>
      {filtered ? (
        <button type="button" onClick={onReset} className="btn-ghost">
          Clear filters
        </button>
      ) : (
        <button type="button" onClick={onNew} className="btn-primary">
          <Icon name="plus" />
          Issue your first ticket
        </button>
      )}
    </div>
  );
}

export default function Dashboard() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const { items, total, page, pages, listStatus, loadingMore, error, filters, stats } =
    useSelector(selectApplications);

  useEffect(() => {
    dispatch(fetchStats());
  }, [dispatch]);

  useEffect(() => {
    const request = dispatch(fetchApplications());
    return () => request.abort();
  }, [dispatch, filters]);

  const changeFilter = useCallback((patch) => dispatch(setFilter(patch)), [dispatch]);
  const onNew = () => dispatch(openDrawer());
  const onReset = () => dispatch(resetFilters());

  const filtered = Boolean(filters.status || filters.type || filters.q.trim());
  const chips = [
    filters.status && { key: 'status', label: STATUS_META[filters.status].label },
    filters.type && { key: 'type', label: TYPE_META[filters.type].label },
    filters.q.trim() && { key: 'q', label: `"${filters.q.trim()}"` },
  ].filter(Boolean);

  return (
    <div className="flex min-h-svh flex-col">
      <Masthead />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-14 px-4 py-10 sm:px-8 sm:py-14">
        <Hero stats={stats} name={user?.name} />

        <div className="border-y-2 border-ink py-8">
          <LineMap
            counts={stats.status}
            activeStatus={filters.status}
            onSelect={(status) => changeFilter({ status })}
          />
        </div>

        <section aria-label="Applications" className="space-y-8">
          <Toolbar
            filters={filters}
            typeCounts={stats.type}
            onChange={changeFilter}
            onNew={onNew}
          />

          <div className="flex flex-wrap items-center gap-3 font-mono text-[0.68rem] tracking-[0.12em] text-ink-soft uppercase">
            <span>
              Showing {items.length} of {total}
            </span>
            {chips.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => changeFilter({ [c.key]: c.key === 'q' ? '' : null })}
                className="flex items-center gap-1.5 border border-ink bg-paper-light px-2 py-1 text-ink hover:bg-ink hover:text-paper-light"
                aria-label={`Remove filter ${c.label}`}
              >
                {c.label}
                <Icon name="close" className="size-3" />
              </button>
            ))}
            {chips.length > 1 && (
              <button type="button" onClick={onReset} className="underline underline-offset-4 hover:text-ink">
                Clear all
              </button>
            )}
          </div>

          {listStatus === 'loading' && items.length === 0 && <Skeleton />}

          {listStatus === 'failed' && (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-4 border-2 border-st-rejected bg-st-rejected/10 px-5 py-4">
              <p className="font-mono text-xs">{error}</p>
              <button type="button" className="btn-ghost" onClick={() => dispatch(fetchApplications())}>
                Retry
              </button>
            </div>
          )}

          {listStatus === 'succeeded' && items.length === 0 && (
            <EmptyState filtered={filtered} onNew={onNew} onReset={onReset} />
          )}

          {items.length > 0 && (
            <div
              className={`grid gap-7 transition-opacity md:grid-cols-2 2xl:grid-cols-3 ${
                listStatus === 'loading' ? 'opacity-50' : ''
              }`}
            >
              {items.map((app, i) => (
                <TicketCard key={app.id} app={app} index={i} />
              ))}
            </div>
          )}

          {page < pages && items.length > 0 && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                className="btn-ghost"
                disabled={loadingMore}
                onClick={() => dispatch(fetchApplications({ append: true }))}
              >
                {loadingMore ? 'Loading' : 'Load more tickets'}
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="border-t-2 border-ink">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 font-mono text-[0.65rem] tracking-[0.16em] text-ink-soft uppercase sm:px-8">
          <span>taba3Job / follow every application</span>
          <span>Wishlist &middot; Applied &middot; Interview &middot; Offer</span>
        </div>
      </footer>

      <ApplicationDrawer />
    </div>
  );
}
