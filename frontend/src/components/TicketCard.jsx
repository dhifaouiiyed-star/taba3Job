import { Fragment, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { deleteApplication, updateApplication } from '../features/applications/applicationsSlice';
import { openDrawer, pushToast } from '../features/ui/uiSlice';
import { LINE, STATUS_META, TYPE_META, WORK_MODE_LABEL, statusStyle } from '../lib/constants';
import { daysSince, formatDate, hostOf, ticketCode } from '../lib/format';
import Icon from './Icon';

/** The last station reached on the main line (used to draw progress for rejected tickets). */
function lastStop(app) {
  if (app.status !== 'rejected') return app.status;
  const prior = [...(app.history || [])].reverse().find((h) => h.status !== 'rejected');
  return prior?.status || 'applied';
}

function StatusTrack({ app, disabled, onMove }) {
  const reachedIdx = LINE.indexOf(lastStop(app));
  const rejected = app.status === 'rejected';

  return (
    <div className="flex items-center" role="group" aria-label="Move along the line">
      {LINE.map((s, i) => {
        const reached = i <= reachedIdx;
        const current = !rejected && s === app.status;
        return (
          <Fragment key={s}>
            {i > 0 && (
              <span
                aria-hidden="true"
                className={`h-[3px] w-5 sm:w-7 ${reached && !rejected ? 'bg-ink' : reached ? 'bg-ink/50' : 'bg-ink/15'}`}
              />
            )}
            <button
              type="button"
              disabled={disabled || current}
              onClick={() => onMove(s)}
              title={`Move to ${STATUS_META[s].label}`}
              aria-label={`Move to ${STATUS_META[s].label}${current ? ' (current)' : ''}`}
              className={`relative grid shrink-0 place-items-center rounded-full border-2 border-ink transition-transform hover:scale-125 disabled:cursor-default disabled:hover:scale-100 ${
                current ? 'size-5' : 'size-3.5'
              } ${reached ? '' : 'bg-paper-light'}`}
              style={reached ? { background: current ? STATUS_META[s].color : 'var(--color-ink)' } : undefined}
            />
          </Fragment>
        );
      })}
      {rejected && (
        <>
          <span aria-hidden="true" className="h-0 w-4 border-t-[3px] border-dashed border-st-rejected sm:w-6" />
          <span
            className="grid size-5 place-items-center rounded-full border-2 border-ink bg-st-rejected text-paper-light"
            title="Rejected"
          >
            <Icon name="x" className="size-3" strokeWidth={3} />
          </span>
        </>
      )}
    </div>
  );
}

export default function TicketCard({ app, index = 0 }) {
  const dispatch = useDispatch();
  const busy = useSelector((s) => Boolean(s.applications.busy[app.id]));
  const [confirming, setConfirming] = useState(false);

  const meta = STATUS_META[app.status];
  const days = daysSince(app.appliedAt || app.createdAt);
  const rejected = app.status === 'rejected';

  const move = async (status) => {
    const result = await dispatch(updateApplication({ id: app.id, changes: { status } }));
    if (updateApplication.fulfilled.match(result)) {
      dispatch(pushToast({ message: `${app.company} moved to ${STATUS_META[status].label}.`, tone: 'success' }));
    } else {
      dispatch(pushToast({ message: result.payload?.message || 'Could not update status.', tone: 'error' }));
    }
  };

  const remove = async () => {
    const result = await dispatch(deleteApplication(app.id));
    if (deleteApplication.fulfilled.match(result)) {
      dispatch(pushToast({ message: `Ticket for ${app.company} torn up.` }));
    } else {
      setConfirming(false);
      dispatch(pushToast({ message: result.payload?.message || 'Could not delete.', tone: 'error' }));
    }
  };

  const meta2 = [app.location, WORK_MODE_LABEL[app.workMode], app.compensation].filter(Boolean);

  return (
    <article
      className={`ticket animate-rise ${busy ? 'pointer-events-none opacity-60' : ''}`}
      style={{ ...statusStyle(app.status), animationDelay: `${Math.min(index, 12) * 40}ms` }}
      aria-busy={busy}
    >
      {/* stub */}
      <div className="ticket-stub flex flex-col items-center justify-between py-4">
        <span className="vertical-text font-mono text-[0.68rem] font-bold tracking-[0.3em] uppercase">
          {TYPE_META[app.type].label}
        </span>
        <span className="flex flex-col items-center leading-none">
          <span className="font-display text-4xl">{days ?? '-'}</span>
          <span className="mt-1 font-mono text-[0.55rem] tracking-[0.2em] uppercase opacity-80">
            {days === 1 ? 'day' : 'days'}
          </span>
        </span>
      </div>

      {/* body */}
      <div className="flex min-w-0 flex-col gap-4 p-5 pl-6">
        <div className="flex items-start justify-between gap-3">
          <span className="font-mono text-[0.65rem] tracking-[0.16em] text-ink-soft">
            {ticketCode(app)}
            {app.appliedAt && <> &middot; {formatDate(app.appliedAt)?.toUpperCase()}</>}
          </span>
          <span
            className="inline-flex shrink-0 items-center gap-1.5 border-2 border-ink px-2 py-0.5 font-mono text-[0.6rem] font-bold tracking-[0.16em] uppercase"
            style={{ background: meta.color, color: meta.fg }}
          >
            {meta.label}
          </span>
        </div>

        <div className="min-w-0">
          <h3 className={`truncate font-display text-[2rem] leading-[1.05] ${rejected ? 'line-through decoration-st-rejected decoration-2' : ''}`}>
            {app.company}
          </h3>
          <p className="truncate font-medium">{app.position}</p>
          {meta2.length > 0 && (
            <p className="mt-1 truncate font-mono text-[0.7rem] text-ink-soft">{meta2.join('  /  ')}</p>
          )}
        </div>

        {app.description && (
          <p className="line-clamp-2 text-sm leading-relaxed text-ink-soft">{app.description}</p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-ink/20 pt-4">
          <div className="flex items-center gap-3">
            <StatusTrack app={app} disabled={busy} onMove={move} />
            <button
              type="button"
              onClick={() => move(rejected ? lastStop(app) : 'rejected')}
              className="font-mono text-[0.6rem] font-semibold tracking-[0.14em] text-ink-soft uppercase underline-offset-4 hover:text-st-rejected hover:underline"
            >
              {rejected ? 'Reopen' : 'Reject'}
            </button>
          </div>

          {confirming ? (
            <div className="flex items-center gap-2" role="group" aria-label="Confirm deletion">
              <span className="font-mono text-[0.65rem] text-st-rejected">Tear it up?</span>
              <button type="button" onClick={remove} className="btn border-st-rejected bg-st-rejected px-2.5 py-1 text-[0.6rem] text-paper-light">
                Delete
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="btn-ghost px-2.5 py-1 text-[0.6rem]">
                Keep
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              {app.link && (
                <a
                  href={app.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2 py-1 font-mono text-[0.65rem] text-ink hover:text-signal"
                  title={app.link}
                >
                  {hostOf(app.link)}
                  <Icon name="arrowUpRight" className="size-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={() => dispatch(openDrawer(app.id))}
                className="grid size-8 place-items-center hover:bg-ink hover:text-paper-light"
                aria-label={`Edit ${app.company}`}
                title="Edit"
              >
                <Icon name="pencil" />
              </button>
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="grid size-8 place-items-center hover:bg-st-rejected hover:text-paper-light"
                aria-label={`Delete ${app.company}`}
                title="Delete"
              >
                <Icon name="trash" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
