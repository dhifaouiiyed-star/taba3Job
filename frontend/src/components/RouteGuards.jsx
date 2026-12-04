import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router';
import Wordmark from './Wordmark';

export function BootScreen() {
  return (
    <div className="grid min-h-svh place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-6">
        <Wordmark className="text-5xl" />
        <div className="relative h-1 w-48 overflow-hidden bg-ink/15">
          <span className="absolute inset-y-0 left-0 w-1/3 animate-[boot_1.1s_ease-in-out_infinite] bg-ink" />
        </div>
        <span className="label-mono">Checking your ticket</span>
      </div>
      <style>{'@keyframes boot{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}'}</style>
    </div>
  );
}

export function ProtectedRoute() {
  const status = useSelector((s) => s.auth.status);
  const location = useLocation();

  if (status === 'idle' || status === 'checking') return <BootScreen />;
  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

export function GuestRoute() {
  const status = useSelector((s) => s.auth.status);
  const location = useLocation();

  if (status === 'idle' || status === 'checking') return <BootScreen />;
  if (status === 'authenticated') {
    return <Navigate to={location.state?.from || '/'} replace />;
  }
  return <Outlet />;
}
