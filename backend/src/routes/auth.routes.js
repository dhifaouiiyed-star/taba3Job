import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, logout, me, register } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../validators/schemas.js';

const credentialsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { message: 'Too many attempts, please try again in a few minutes' } },
});

/** Routes reachable without a session. */
export const publicAuthRouter = Router();
publicAuthRouter.post('/register', credentialsLimiter, validate(registerSchema), register);
publicAuthRouter.post('/login', credentialsLimiter, validate(loginSchema), login);
publicAuthRouter.post('/logout', logout);

/** Routes that need a session (mounted after requireAuth). */
export const privateAuthRouter = Router();
privateAuthRouter.get('/me', requireAuth, me);
