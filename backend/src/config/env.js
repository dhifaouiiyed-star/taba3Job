const NODE_ENV = process.env.NODE_ENV || 'development';
const isProduction = NODE_ENV === 'production';

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const jwtSecret = required('JWT_SECRET');
if (isProduction && jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters in production');
}

const cookieSecureRaw = process.env.COOKIE_SECURE;

export const env = Object.freeze({
  nodeEnv: NODE_ENV,
  isProduction,
  port: Number(process.env.PORT) || 3000,
  mongoUri: required('MONGO_URI').trim(),
  mongoDbName: process.env.MONGO_DB_NAME || 'taba3job',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'taba3job_session',
  // Secure cookies by default in production; allow an explicit opt-out for plain-HTTP deployments.
  cookieSecure: cookieSecureRaw ? cookieSecureRaw === 'true' : isProduction,
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  trustProxy: Number(process.env.TRUST_PROXY ?? 1),
});
