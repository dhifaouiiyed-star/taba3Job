import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';

const JWT_OPTIONS = { algorithm: 'HS256', issuer: 'taba3job-api', audience: 'taba3job-web' };

const MS = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };

function durationToMs(value) {
  const match = /^(\d+)([smhd])$/.exec(String(value));
  return match ? Number(match[1]) * MS[match[2]] : 7 * MS.d;
}

export function signToken(userId) {
  return jwt.sign({ sub: userId.toString() }, env.jwtSecret, {
    ...JWT_OPTIONS,
    expiresIn: env.jwtExpiresIn,
  });
}

const cookieOptions = () => ({
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: 'strict',
  path: '/',
});

export function setAuthCookie(res, token) {
  res.cookie(env.cookieName, token, { ...cookieOptions(), maxAge: durationToMs(env.jwtExpiresIn) });
}

export function clearAuthCookie(res) {
  res.clearCookie(env.cookieName, cookieOptions());
}

/** Rejects any request without a valid session cookie and attaches req.user. */
export async function requireAuth(req, res, next) {
  const token = req.cookies?.[env.cookieName];
  if (!token) return next(HttpError.unauthorized());

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, JWT_OPTIONS);
  } catch {
    clearAuthCookie(res);
    return next(HttpError.unauthorized('Session expired, please sign in again'));
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    clearAuthCookie(res);
    return next(HttpError.unauthorized('Account no longer exists'));
  }

  req.user = user;
  return next();
}
