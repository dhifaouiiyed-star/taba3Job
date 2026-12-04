import { LINE, STATUS_META } from '../lib/constants';
import { pad } from '../lib/format';

const ORDER = [...LINE, 'rejected'];

// Vertical centre of the station circle: label (1rem) + gap (0.75rem) + circle radius.
const TRACK_Y = 'top-[3.5rem] sm:top-[4rem]';

function Segment({ side, kind }) {
  if (!kind) return null;
  const pos = side === 'left' ? 'left-0 right-1/2' : 'left-1/2 right-0';
  const look =
    kind === 'solid'
      ? 'h-1.5 bg-ink'
      : 'h-0 border-t-[5px] border-dashed border-ink/45';
  return <span aria-hidden="true" className={`absolute ${TRACK_Y} ${pos} -translate-y-1/2 ${look}`} />;
}

function Station({ status, index, count, active, dimmed, onSelect }) {
  const meta = STATUS_META[status];
  const left = index === 0 ? null : status === 'rejected' ? 'dashed' : 'solid';
  const right = index === ORDER.length - 1 ? null : status === 'offer' ? 'dashed' : 'solid';

  return (
    <div className="relative">
      <Segment side="left" kind={left} />
      <Segment side="right" kind={right} />
      <button
        type="button"
        onClick={() => onSelect(active ? null : status)}
        aria-pressed={active}
        aria-label={`${meta.label}: ${count} application${count === 1 ? '' : 's'}${active ? ', filter active' : ''}`}
        className={`group relative z-10 mx-auto flex flex-col items-center gap-3 text-center transition-opacity duration-200 ${
          dimmed ? 'opacity-40 hover:opacity-100' : ''
        }`}
      >
        <span className="h-4 font-mono text-[0.6rem] leading-4 tracking-[0.2em] text-ink-soft">
          {pad(index + 1)} / {meta.code}
        </span>
        <span
          className={`grid size-14 place-items-center rounded-full border-[3px] border-ink font-mono text-base font-bold transition-transform duration-200 group-hover:scale-110 sm:size-[4.5rem] sm:text-xl ${
            active ? 'scale-110 ring-[3px] ring-ink ring-offset-4 ring-offset-paper' : ''
          }`}
          style={{ background: meta.color, color: meta.fg }}
        >
          {pad(count)}
        </span>
        <span className="font-display text-xl leading-none sm:text-[1.9rem]">{meta.label}</span>
        <span className="hidden font-mono text-[0.62rem] text-ink-soft sm:block">{meta.hint}</span>
      </button>
    </div>
  );
}

/**
 * The pipeline drawn as a transit line: four stations on a solid track, with
 * "Rejected" on a dashed spur. Each station doubles as a status filter.
 */
export default function LineMap({ counts, activeStatus, onSelect }) {
  return (
    <section aria-label="Applications by status">
      <div className="scrollbar-none -mx-4 overflow-x-auto px-4 pt-1 pb-3 sm:mx-0 sm:px-0">
        <div className="grid min-w-[30rem] grid-cols-5">
          {ORDER.map((s, i) => (
            <Station
              key={s}
              status={s}
              index={i}
              count={counts[s] || 0}
              active={activeStatus === s}
              dimmed={Boolean(activeStatus) && activeStatus !== s}
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
