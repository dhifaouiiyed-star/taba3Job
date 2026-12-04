import { useDispatch, useSelector } from 'react-redux';
import { logout, selectUser } from '../features/auth/authSlice';
import { todayLabel } from '../lib/format';
import Wordmark from './Wordmark';

export default function Masthead() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const initials = (user?.name || '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <header className="border-b-2 border-ink bg-paper/85 backdrop-blur supports-[backdrop-filter]:bg-paper/70 sticky top-0 z-30">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <Wordmark className="text-[1.75rem]" />
        <span className="hidden font-mono text-[0.68rem] tracking-[0.2em] text-ink-soft uppercase md:block">
          {todayLabel()}
        </span>
        <div className="flex items-center gap-3">
          <span className="hidden text-right sm:block">
            <span className="block text-sm leading-tight font-semibold">{user?.name}</span>
            <span className="block font-mono text-[0.65rem] text-ink-soft">{user?.email}</span>
          </span>
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-full border-2 border-ink bg-signal font-mono text-xs font-bold text-paper-light"
          >
            {initials}
          </span>
          <button type="button" onClick={() => dispatch(logout())} className="btn-ghost px-3 py-2 text-[0.65rem]">
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
