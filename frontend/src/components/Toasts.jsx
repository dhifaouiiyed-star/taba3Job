import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { dismissToast } from '../features/ui/uiSlice';
import Icon from './Icon';

const TONE = {
  info: 'bg-ink',
  success: 'bg-st-offer',
  error: 'bg-st-rejected',
};

function Toast({ toast }) {
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(() => dispatch(dismissToast(toast.id)), 4200);
    return () => clearTimeout(timer);
  }, [dispatch, toast.id]);

  return (
    <div
      role={toast.tone === 'error' ? 'alert' : 'status'}
      className="animate-rise flex items-stretch border-2 border-ink bg-paper-light shadow-[4px_4px_0_0_var(--color-ink)]"
    >
      <span className={`w-2 shrink-0 ${TONE[toast.tone] || TONE.info}`} aria-hidden="true" />
      <p className="flex-1 px-4 py-3 font-mono text-xs leading-relaxed">{toast.message}</p>
      <button
        type="button"
        onClick={() => dispatch(dismissToast(toast.id))}
        className="px-3 text-ink-soft hover:text-ink"
        aria-label="Dismiss notification"
      >
        <Icon name="close" className="size-3.5" />
      </button>
    </div>
  );
}

export default function Toasts() {
  const toasts = useSelector((s) => s.ui.toasts);
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 left-4 right-4 z-[60] flex flex-col gap-3 sm:right-auto sm:w-96"
    >
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <Toast toast={t} />
        </div>
      ))}
    </div>
  );
}
