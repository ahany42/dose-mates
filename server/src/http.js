import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { FAMILY, USER, one, rows } from './db.js';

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
  // Postgres can't store a null character.
  if (value.includes('\0')) fail(400, `${label} isn't valid.`);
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

export const isId = (value) => typeof value === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);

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
const DEVICE = 'dm_device';
const cookieOptions = {
  httpOnly: true, sameSite: 'lax', secure: !!process.env.VERCEL, path: '/',
};
const DAYS = 60;
const DEVICE_DAYS = 365;

const sign = (payload, days) => jwt.sign(payload, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: `${days}d`, jwtid: randomUUID() });
function readToken(token) {
  try { return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }); } catch { return null; }
}
// Sessions from before tokens had an id are told apart by when they began.
const sessionKey = (payload) => payload.jti ?? `${payload.id}:${payload.iat}`;

// Counts the try before it is checked, so tries sent all at once can't slip past the limit.
export async function limitTries(key, most) {
  const { count } = await one(
    `insert into dosemates.attempts as a (key, count, reset_at) values ($1, 1, now() + interval '15 minutes')
    on conflict (key) do update set
      count = case when a.reset_at <= now() then 1 else a.count + 1 end,
      reset_at = case when a.reset_at <= now() then excluded.reset_at else a.reset_at end
    returning count`, [key],
  );
  if (count === 1) await rows('delete from dosemates.attempts where reset_at <= now()');
  if (count > most) fail(429, 'Too many tries. Wait 15 minutes, then try again.');
}
export const clearTries = (key) => rows('delete from dosemates.attempts where key = $1', [key]);

// A device that has signed in to this account before gets its own tries, so a stranger can't use up the owner's.
export function triesKey(req, email, user) {
  const device = readToken(req.cookies[DEVICE]);
  return user && device?.device === user.id ? `device:${device.jti}` : `email:${email}`;
}

export function signIn(res, user) {
  res.cookie(COOKIE, sign({ id: user.id }, DAYS), { ...cookieOptions, maxAge: DAYS * 86400000 });
  res.cookie(DEVICE, sign({ device: user.id }, DEVICE_DAYS), { ...cookieOptions, maxAge: DEVICE_DAYS * 86400000 });
}

export async function signOut(req, res) {
  const payload = readToken(req.cookies[COOKIE]);
  if (payload?.id) {
    await rows('delete from dosemates.ended_sessions where expires_at <= now()');
    await rows(
      'insert into dosemates.ended_sessions (key, expires_at) values ($1, to_timestamp($2)) on conflict (key) do nothing',
      [sessionKey(payload), payload.exp],
    );
  }
  res.clearCookie(COOKIE, cookieOptions);
}

export async function requireUser(req, res, next) {
  const payload = readToken(req.cookies[COOKIE]);
  if (!payload?.id) fail(401, 'Please sign in.');
  req.user = await one(
    `select ${USER} from dosemates.users where id = $1
    and not exists (select 1 from dosemates.ended_sessions where key = $2)`, [payload.id, sessionKey(payload)],
  );
  if (!req.user) fail(401, 'Please sign in.');
  next();
}

export async function requireFamily(req, res, next) {
  req.family = req.user.family && await one(`select ${FAMILY} from dosemates.families where id = $1`, [req.user.family]);
  if (!req.family) fail(409, 'Create or join a family first.');
  next();
}
