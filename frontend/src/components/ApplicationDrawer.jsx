import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  createApplication,
  selectApplicationById,
  updateApplication,
} from '../features/applications/applicationsSlice';
import { closeDrawer, pushToast } from '../features/ui/uiSlice';
import {
  STATUSES,
  STATUS_META,
  TYPES,
  TYPE_META,
  WORK_MODES,
  WORK_MODE_LABEL,
  statusStyle,
} from '../lib/constants';
import { formatDate, localToday, ticketCode, toDateInput } from '../lib/format';
import FormField from './FormField';
import Icon from './Icon';

const blank = {
  type: 'job',
  company: '',
  position: '',
  location: '',
  workMode: 'onsite',
  link: '',
  status: 'applied',
  appliedAt: '',
  compensation: '',
  description: '',
};

function fromApplication(app) {
  if (!app) return { ...blank, appliedAt: localToday() };
  return {
    type: app.type,
    company: app.company,
    position: app.position,
    location: app.location || '',
    workMode: app.workMode || 'onsite',
    link: app.link || '',
    status: app.status,
    appliedAt: toDateInput(app.appliedAt),
    compensation: app.compensation || '',
    description: app.description || '',
  };
}

function validate(values) {
  const errors = {};
  if (!values.company.trim()) errors.company = 'Company is required';
  if (!values.position.trim()) errors.position = 'Position is required';
  if (values.link.trim()) {
    try {
      const u = new URL(values.link.trim());
      if (!['http:', 'https:'].includes(u.protocol)) throw new Error('protocol');
    } catch {
      errors.link = 'Use a full link, starting with https://';
    }
  }
  return errors;
}

function Segmented({ label, options, value, onChange, renderOption }) {
  return (
    <fieldset>
      <legend className="label-mono mb-2">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value === opt;
          return (
            <label key={opt} className="cursor-pointer">
              <input
                type="radio"
                className="peer sr-only"
                checked={active}
                onChange={() => onChange(opt)}
                name={label}
              />
              <span
                className={`flex items-center gap-2 border-2 border-ink px-3 py-1.5 font-mono text-[0.68rem] font-semibold tracking-[0.1em] uppercase transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal ${
                  active ? 'bg-ink text-paper-light' : 'bg-paper-light hover:bg-paper-deep'
                }`}
              >
                {renderOption ? renderOption(opt, active) : opt}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function ApplicationForm({ app, onClose }) {
  const dispatch = useDispatch();
  const [values, setValues] = useState(() => fromApplication(app));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const firstInput = useRef(null);
  const editing = Boolean(app);

  useEffect(() => {
    firstInput.current?.focus();
  }, []);

  const set = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };
  const onInput = (e) => set(e.target.name, e.target.value);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload = {
      ...values,
      company: values.company.trim(),
      position: values.position.trim(),
      location: values.location.trim(),
      link: values.link.trim(),
      compensation: values.compensation.trim(),
      description: values.description.trim(),
      appliedAt: values.appliedAt || null,
    };

    setSubmitting(true);
    const action = editing
      ? updateApplication({ id: app.id, changes: payload })
      : createApplication(payload);
    const result = await dispatch(action);
    setSubmitting(false);

    if (result.meta.requestStatus === 'fulfilled') {
      dispatch(
        pushToast({
          message: editing ? `${payload.company} updated.` : `New ticket issued for ${payload.company}.`,
          tone: 'success',
        }),
      );
      onClose();
    } else {
      setErrors(result.payload?.fields || {});
      dispatch(pushToast({ message: result.payload?.message || 'Could not save.', tone: 'error' }));
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-4 border-b-2 border-ink px-6 py-5 sm:px-8">
        <div>
          <p className="label-mono">{editing ? `Amend / ${ticketCode(app)}` : 'Issue / New ticket'}</p>
          <h2 id="drawer-title" className="mt-1 font-display text-4xl leading-none">
            {editing ? (
              <>
                Edit <em>{app.company}</em>
              </>
            ) : (
              <>
                A new <em>application</em>
              </>
            )}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid size-10 shrink-0 place-items-center border-2 border-ink hover:bg-ink hover:text-paper-light"
          aria-label="Close"
        >
          <Icon name="close" />
        </button>
      </div>

      <div className="flex-1 space-y-8 overflow-y-auto px-6 py-7 sm:px-8">
        <fieldset>
          <legend className="label-mono mb-2">Kind of application</legend>
          <div className="grid grid-cols-2 gap-3">
            {TYPES.map((t) => {
              const active = values.type === t;
              return (
                <label key={t} className="cursor-pointer">
                  <input
                    type="radio"
                    name="type"
                    className="peer sr-only"
                    checked={active}
                    onChange={() => set('type', t)}
                  />
                  <span
                    className={`flex items-end justify-between border-2 border-ink px-4 py-3 transition-all peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal ${
                      active ? 'bg-ink text-paper-light shadow-[4px_4px_0_0_var(--color-signal)]' : 'bg-paper-light hover:bg-paper-deep'
                    }`}
                  >
                    <span className="font-display text-2xl leading-none">{TYPE_META[t].label}</span>
                    <span className={`font-mono text-[0.62rem] tracking-[0.2em] ${active ? 'text-signal' : 'text-ink-soft'}`}>
                      {TYPE_META[t].code}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-7 sm:grid-cols-2">
          <FormField
            index="01"
            label="Company"
            name="company"
            required
            maxLength={120}
            value={values.company}
            onChange={onInput}
            error={errors.company}
            placeholder="Who is hiring"
            ref={firstInput}
          />
          <FormField
            index="02"
            label={values.type === 'internship' ? 'Internship role' : 'Position'}
            name="position"
            required
            maxLength={160}
            value={values.position}
            onChange={onInput}
            error={errors.position}
            placeholder="Role title"
          />
          <FormField
            index="03"
            label="Location"
            name="location"
            maxLength={120}
            value={values.location}
            onChange={onInput}
            error={errors.location}
            placeholder="City, country"
          />
          <FormField
            index="04"
            label="Compensation"
            name="compensation"
            maxLength={80}
            value={values.compensation}
            onChange={onInput}
            error={errors.compensation}
            placeholder="Salary or stipend"
          />
        </div>

        <Segmented
          label="Work mode"
          options={WORK_MODES}
          value={values.workMode}
          onChange={(v) => set('workMode', v)}
          renderOption={(m) => WORK_MODE_LABEL[m]}
        />

        <FormField
          index="05"
          label="Posting link"
          name="link"
          type="url"
          inputMode="url"
          maxLength={2048}
          value={values.link}
          onChange={onInput}
          error={errors.link}
          placeholder="https://company.com/careers/role"
        />

        <Segmented
          label="Current stop"
          options={STATUSES}
          value={values.status}
          onChange={(v) => set('status', v)}
          renderOption={(s) => (
            <>
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full border border-ink"
                style={{ background: STATUS_META[s].color }}
              />
              {STATUS_META[s].label}
            </>
          )}
        />

        <FormField
          index="06"
          label="Applied on"
          name="appliedAt"
          type="date"
          value={values.appliedAt}
          onChange={onInput}
          error={errors.appliedAt}
          className="sm:w-1/2"
          hint="Leave empty if not sent yet"
        />

        <FormField
          index="07"
          label="Description and notes"
          name="description"
          as="textarea"
          maxLength={5000}
          value={values.description}
          onChange={onInput}
          error={errors.description}
          hint={`${values.description.length} / 5000`}
          placeholder="What the role is about, contacts, next steps..."
        />

        {editing && app.history?.length > 0 && (
          <section aria-label="Status history" className="border-t-2 border-dashed border-ink/25 pt-6">
            <p className="label-mono mb-4">Journey so far</p>
            <ol className="relative space-y-4 border-l-2 border-ink pl-6">
              {app.history.map((h, i) => (
                <li key={`${h.status}-${h.at}-${i}`} className="relative" style={statusStyle(h.status)}>
                  <span
                    aria-hidden="true"
                    className="absolute top-1 -left-[1.95rem] size-3.5 rounded-full border-2 border-ink bg-[var(--st)]"
                  />
                  <span className="font-display text-xl leading-none">{STATUS_META[h.status].label}</span>
                  <span className="ml-3 font-mono text-[0.65rem] text-ink-soft">{formatDate(h.at)}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 border-t-2 border-ink bg-paper px-6 py-4 sm:px-8">
        <button type="button" onClick={onClose} className="btn-ghost">
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Saving' : editing ? 'Save changes' : 'Issue ticket'}
        </button>
      </div>
    </form>
  );
}

export default function ApplicationDrawer() {
  const dispatch = useDispatch();
  const { open, editingId, session } = useSelector((s) => s.ui.drawer);
  const app = useSelector(selectApplicationById(editingId));

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') dispatch(closeDrawer());
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, dispatch]);

  if (!open) return null;
  // The ticket being edited may have disappeared (deleted elsewhere): fall back to closing.
  if (editingId && !app) return null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <button
        type="button"
        aria-label="Close panel"
        tabIndex={-1}
        onClick={() => dispatch(closeDrawer())}
        className="animate-fade-in absolute inset-0 cursor-default bg-ink/45 backdrop-blur-[2px]"
      />
      <div className="animate-slide-in absolute inset-y-0 right-0 flex w-full max-w-2xl flex-col border-l-2 border-ink bg-paper">
        <ApplicationForm key={session} app={app} onClose={() => dispatch(closeDrawer())} />
      </div>
    </div>
  );
}
