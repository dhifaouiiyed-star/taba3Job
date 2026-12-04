import { LINE, STATUS_META } from '../lib/constants';
import Wordmark from './Wordmark';

function RouteBoard() {
  return (
    <div className="relative ml-2 h-72 w-48" aria-hidden="true">
      <span className="absolute top-0 bottom-0 left-[9px] w-1 bg-paper-light/20" />
      <span className="animate-travel absolute left-[3px] z-10 -mt-2 size-4 rounded-full bg-signal shadow-[0_0_0_6px_rgb(255_91_31/0.25)]" />
      {LINE.map((s, i) => (
        <div
          key={s}
          className="absolute left-0 flex -translate-y-1/2 items-center gap-4"
          style={{ top: `${(i / (LINE.length - 1)) * 100}%` }}
        >
          <span
            className="size-[22px] rounded-full border-4 border-ink"
            style={{ background: STATUS_META[s].color }}
          />
          <span className="flex flex-col">
            <span className="font-mono text-[0.65rem] tracking-[0.2em] text-paper-light/50">
              {String(i + 1).padStart(2, '0')} / {STATUS_META[s].code}
            </span>
            <span className="font-display text-2xl leading-none text-paper-light">{STATUS_META[s].label}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.15fr_1fr]">
      <aside className="relative flex flex-col justify-between gap-10 overflow-hidden bg-ink px-6 py-8 text-paper-light sm:px-10 lg:px-14 lg:py-12">
        <div className="flex items-center justify-between">
          <Wordmark light className="text-3xl" />
          <span className="font-mono text-[0.65rem] tracking-[0.2em] text-paper-light/50">LINE 01</span>
        </div>

        <div className="grid items-center gap-12 xl:grid-cols-[1fr_auto]">
          <div>
            <h2 className="font-display text-5xl leading-[0.95] tracking-tight text-balance sm:text-6xl xl:text-7xl">
              Follow every application <em className="text-signal">to its last stop.</em>
            </h2>
            <p className="mt-6 max-w-md font-mono text-xs leading-relaxed text-paper-light/60">
              taba3 /ta-ba-a/ : to follow. Log jobs and internships with their links and notes, move
              them down the line, and always know where each one stands.
            </p>
          </div>
          <div className="hidden xl:block">
            <RouteBoard />
          </div>
        </div>

        <div className="hidden items-center gap-4 font-mono text-[0.65rem] tracking-[0.2em] text-paper-light/40 lg:flex">
          <span>WISHLIST</span>
          <span className="h-px flex-1 bg-paper-light/20" />
          <span>OFFER</span>
        </div>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 size-72 rounded-full border-[28px] border-paper-light/5"
        />
      </aside>

      <main className="flex items-center justify-center px-5 py-12 sm:px-10">{children}</main>
    </div>
  );
}
