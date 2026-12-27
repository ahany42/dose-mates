import jwt from 'jsonwebtoken';
import { FAMILY, USER, one } from './db.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const fail = (status, message) => { throw new HttpError(status, message); };

export function text(value, label, { max = 80, optional = false } = {}) {
  if (value === undefined || value === null || value === '') {
    if (optional) return '';
    fail(400, `${label} is needed.`);
  }
  if (typeof value !== 'string') fail(400, `${label} isn't valid.`);
  const clean = value.trim();
  if (!clean && !optional) fail(400, `${label} is needed.`);
  if (clean.length > max) fail(400, `${label} is too long.`);
  return clean;
}

export function whole(value, label, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) {
    fail(400, `${label} must be a whole number from ${min} to ${max}.`);
  }
  return value;
}

export const oneOf = (value, list, label) => (list.includes(value) ? value : fail(400, `${label} isn't valid.`));

export function isoDate(value, label) {
  const ok = typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value)
    && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
    && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
  return ok ? value : fail(400, `${label} isn't a valid date.`);
}

export const clock = (value, label) => (
  typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : fail(400, `${label} isn't a valid time.`)
);

const COOKIE = 'dm_session';
const cookieOptions = {
  httpOnly: true, sameSite: 'lax', secure: !!process.env.VERCEL, path: '/',
};
const DAYS = 60;

export function signIn(res, user) {
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: `${DAYS}d` });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: DAYS * 86400000 });
}
export const signOut = (res) => res.clearCookie(COOKIE, cookieOptions);

export async function requireUser(req, res, next) {
  let payload;
  try {
    payload = jwt.verify(req.cookies[COOKIE], process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    fail(401, 'Please sign in.');
  }
  req.user = await one(`select ${USER} from dosemates.users where id = $1`, [payload.id]);
  if (!req.user) fail(401, 'Please sign in.');
  next();
}

export async function requireFamily(req, res, next) {
  req.family = req.user.family && await one(`select ${FAMILY} from dosemates.families where id = $1`, [req.user.family]);
  if (!req.family) fail(409, 'Create or join a family first.');
  next();
}
