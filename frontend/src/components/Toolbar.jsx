import { useEffect, useState } from 'react';
import { SORTS } from '../lib/constants';
import Icon from './Icon';

function TypeSwitch({ value, onChange, counts }) {
  const options = [
    { value: null, label: 'All', count: (counts.job || 0) + (counts.internship || 0) },
    { value: 'job', label: 'Jobs', count: counts.job || 0 },
    { value: 'internship', label: 'Internships', count: counts.internship || 0 },
  ];
  return (
    <div role="radiogroup" aria-label="Application type" className="flex border-2 border-ink">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.label}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`flex items-center gap-2 border-ink px-3 py-2 font-mono text-[0.68rem] font-semibold tracking-[0.12em] uppercase transition-colors not-last:border-r-2 ${
              active ? 'bg-ink text-paper-light' : 'hover:bg-paper-deep'
            }`}
          >
            {o.label}
            <span className={active ? 'text-signal' : 'text-ink-soft'}>{o.count}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function Toolbar({ filters, typeCounts, onChange, onNew }) {
  const [query, setQuery] = useState(filters.q);
  const [prevCommitted, setPrevCommitted] = useState(filters.q);
  const committedQuery = filters.q;

  // Filters cleared from outside (chip or "Clear all"): empty the box too.
  if (committedQuery !== prevCommitted) {
    setPrevCommitted(committedQuery);
    if (committedQuery === '') setQuery('');
  }

  // Debounce the search box before it reaches the store (and the API).
  useEffect(() => {
    if (query === committedQuery) return undefined;
    const t = setTimeout(() => onChange({ q: query }), 300);
    return () => clearTimeout(t);
  }, [query, committedQuery, onChange]);

  return (
    <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
        <TypeSwitch value={filters.type} counts={typeCounts} onChange={(type) => onChange({ type })} />

        <label className="relative block sm:w-64 sm:flex-1 xl:w-72 xl:flex-none">
          <span className="sr-only">Search company, role or location</span>
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-0 size-4 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search company, role, city"
            className="field pl-7"
            maxLength={100}
          />
        </label>

        <label className="flex items-center gap-2">
          <span className="label-mono shrink-0">Sort</span>
          <select
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value })}
            className="field min-w-40 cursor-pointer py-2 pr-6 font-mono text-xs"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button type="button" onClick={onNew} className="btn-primary self-start xl:self-auto">
        <Icon name="plus" />
        New application
      </button>
    </div>
  );
}

