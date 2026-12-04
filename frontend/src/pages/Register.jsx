import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import AuthLayout from '../components/AuthLayout';
import FormField from '../components/FormField';
import Icon from '../components/Icon';
import { clearAuthError, register, selectAuth } from '../features/auth/authSlice';

function validate({ name, email, password }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Enter a valid email address';
  if (password.length < 8) errors.password = 'Password must be at least 8 characters';
  else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password = 'Use at least one letter and one number';
  }
  return errors;
}

function strength(password) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Za-z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

export default function Register() {
  const dispatch = useDispatch();
  const { submitting, error, fieldErrors } = useSelector(selectAuth);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [localErrors, setLocalErrors] = useState({});

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (localErrors[name]) setLocalErrors((errs) => ({ ...errs, [name]: undefined }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;
    const errors = validate(form);
    setLocalErrors(errors);
    if (Object.keys(errors).length) return;
    dispatch(register({ name: form.name.trim(), email: form.email.trim(), password: form.password }));
  };

  const errs = { ...fieldErrors, ...Object.fromEntries(Object.entries(localErrors).filter(([, v]) => v)) };
  const score = strength(form.password);

  return (
    <AuthLayout>
      <div className="animate-rise w-full max-w-md">
        <p className="label-mono">Platform 02 / New passenger</p>
        <h1 className="mt-3 font-display text-5xl leading-none sm:text-6xl">
          Get your <em>ticket.</em>
        </h1>
        <p className="mt-3 text-ink-soft">One account, every application you send from now on.</p>

        <form onSubmit={onSubmit} noValidate className="mt-10 space-y-7">
          {error && !Object.keys(fieldErrors).length && (
            <div role="alert" className="border-l-4 border-st-rejected bg-st-rejected/10 px-4 py-3 font-mono text-xs">
              {error}
            </div>
          )}
          <FormField
            index="01"
            label="Full name"
            name="name"
            autoComplete="name"
            required
            value={form.name}
            onChange={onChange}
            error={errs.name}
            placeholder="Your name"
          />
          <FormField
            index="02"
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={onChange}
            error={errs.email}
            placeholder="you@domain.com"
          />
          <div>
            <FormField
              index="03"
              label="Password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              value={form.password}
              onChange={onChange}
              error={errs.password}
              hint="8+ characters, with a letter and a number"
              placeholder="Choose a password"
            />
            <div className="mt-3 grid grid-cols-4 gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`h-1.5 transition-colors ${
                    i < score ? (score >= 3 ? 'bg-st-offer' : 'bg-st-interview') : 'bg-ink/15'
                  }`}
                />
              ))}
            </div>
          </div>
          <button type="submit" className="btn-primary w-full py-3.5" disabled={submitting}>
            {submitting ? 'Printing ticket' : 'Create account'}
            {!submitting && <Icon name="arrowRight" />}
          </button>
        </form>

        <p className="mt-10 border-t-2 border-dashed border-ink/25 pt-6 text-sm text-ink-soft">
          Already travelling with us?{' '}
          <Link to="/login" className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4 hover:text-signal">
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
