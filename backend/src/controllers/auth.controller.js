import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../middleware/auth.js';

// Compared against when the email is unknown, so response timing does not reveal registered emails.
const DUMMY_HASH = bcrypt.hashSync('taba3job-timing-placeholder', 12);

export async function register(req, res) {
  const { name, email, password } = req.validated.body;

  const exists = await User.exists({ email });
  if (exists) throw HttpError.conflict('This email is already registered');

  const user = await User.create({ name, email, password });
  setAuthCookie(res, signToken(user._id));
  res.status(201).json({ user: user.toPublic() });
}

export async function login(req, res) {
  const { email, password } = req.validated.body;

  const user = await User.findOne({ email }).select('+password');
  const valid = user
    ? await user.comparePassword(password)
    : (await bcrypt.compare(password, DUMMY_HASH)) && false;

  if (!valid) throw HttpError.unauthorized('Invalid email or password');

  setAuthCookie(res, signToken(user._id));
  res.json({ user: user.toPublic() });
}

export function logout(_req, res) {
  clearAuthCookie(res);
  res.status(204).end();
}

export function me(req, res) {
  res.json({ user: req.user.toPublic() });
}
