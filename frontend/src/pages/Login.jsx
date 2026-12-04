import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import AuthLayout from '../components/AuthLayout';
import FormField from '../components/FormField';
import Icon from '../components/Icon';
import { clearAuthError, login, selectAuth } from '../features/auth/authSlice';

export default function Login() {
  const dispatch = useDispatch();
  const { submitting, error, fieldErrors } = useSelector(selectAuth);
  const [form, setForm] = useState({ email: '', password: '' });

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;
    dispatch(login({ email: form.email.trim(), password: form.password }));
  };

  return (
    <AuthLayout>
      <div className="animate-rise w-full max-w-md">
        <p className="label-mono">Platform 01 / Sign in</p>
        <h1 className="mt-3 font-display text-5xl leading-none sm:text-6xl">Welcome back.</h1>
        <p className="mt-3 text-ink-soft">Your applications are right where you left them.</p>

        <form onSubmit={onSubmit} noValidate className="mt-10 space-y-7">
          {error && (
            <div role="alert" className="border-l-4 border-st-rejected bg-st-rejected/10 px-4 py-3 font-mono text-xs">
              {error}
            </div>
          )}
          <FormField
            index="01"
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={onChange}
            error={fieldErrors.email}
            placeholder="you@domain.com"
          />
          <FormField
            index="02"
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={form.password}
            onChange={onChange}
            error={fieldErrors.password}
            placeholder="Your password"
          />
          <button type="submit" className="btn-primary w-full py-3.5" disabled={submitting}>
            {submitting ? 'Checking ticket' : 'Board'}
            {!submitting && <Icon name="arrowRight" />}
          </button>
        </form>

        <p className="mt-10 border-t-2 border-dashed border-ink/25 pt-6 text-sm text-ink-soft">
          No ticket yet?{' '}
          <Link to="/register" className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4 hover:text-signal">
            Create an account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
