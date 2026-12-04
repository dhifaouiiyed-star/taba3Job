import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

/** Normalises any axios error into { status, message, fields }. */
export function toApiError(err) {
  if (axios.isCancel(err)) return { status: 0, message: 'Request cancelled', fields: {}, cancelled: true };

  const status = err?.response?.status ?? 0;
  const payload = err?.response?.data?.error;
  const fields = {};
  (payload?.details || []).forEach((d) => {
    if (d.field && !fields[d.field]) fields[d.field] = d.message;
  });

  let message = payload?.message;
  if (!message) {
    if (status === 0) message = 'Cannot reach the server. Check your connection.';
    else if (status >= 500) message = 'The server had a problem. Try again shortly.';
    else message = 'Something went wrong.';
  }
  return { status, message, fields };
}

/**
 * When a protected request answers 401 the session is gone: let the store know.
 * Auth endpoints are excluded because a 401 there is an expected answer.
 */
export function setupInterceptors(store, onSessionExpired) {
  api.interceptors.response.use(
    (res) => res,
    (err) => {
      const url = err?.config?.url || '';
      if (err?.response?.status === 401 && !url.startsWith('/auth/')) {
        store.dispatch(onSessionExpired());
      }
      return Promise.reject(err);
    },
  );
}
