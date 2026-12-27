import { randomInt } from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { DUPLICATE, FAMILY, USER, one, rows } from './db.js';
import { fail, text, whole, oneOf, signIn, signOut, requireUser, requireFamily } from './http.js';

const FACES = ['sara', 'omar', 'lina', 'adam', 'rose', 'sam'];
const MAX_TRIES = 8;

async function session(user) {
  const family = user.family && await one(`select ${FAMILY} from dosemates.families where id = $1`, [user.family]);
  const members = family
    ? await rows('select id, name, relation, face from dosemates.users where family_id = $1 order by created_at', [family.id]) : [];
  return {
    user: { id: user.id, name: user.name, email: user.email, relation: user.relation, face: user.face },
    family: family && { ...family, members },
  };
}

const readEmail = (value) => {
  const email = text(value, 'Email', { max: 200 }).toLowerCase();
  return /^\S+@\S+\.\S+$/.test(email) ? email : fail(400, "That email doesn't look right.");
};
const readPassword = (value) => {
  if (typeof value !== 'string' || value.length < 8) fail(400, 'Use a password of at least 8 characters.');
  // bcrypt ignores everything past 72 bytes.
  if (Buffer.byteLength(value) > 72) fail(400, 'That password is too long.');
  return value;
};

export const auth = Router();

auth.post('/register', async (req, res) => {
  const name = text(req.body.name, 'Your name', { max: 40 });
  const email = readEmail(req.body.email);
  const password = await bcrypt.hash(readPassword(req.body.password), 11);
  let user;
  try {
    user = await one(
      `insert into dosemates.users (name, email, password) values ($1, $2, $3) returning ${USER}`, [name, email, password],
    );
  } catch (error) {
    if (error.code === DUPLICATE) fail(409, 'That email already has an account. Sign in instead.');
    throw error;
  }
  signIn(res, user);
  res.status(201).json(await session(user));
});

const DUMMY = bcrypt.hashSync('no such account', 11);
auth.post('/login', async (req, res) => {
  const email = readEmail(req.body.email);
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const user = await one(`select ${USER} from dosemates.users where email = $1`, [email]);
  if (user?.lockedUntil > new Date()) fail(429, 'Too many tries. Wait 15 minutes, then try again.');
  const ok = await bcrypt.compare(password, user?.password ?? DUMMY);
  if (!user || !ok) {
    if (user) {
      await one(
        `update dosemates.users set
          locked_until = case when failed_logins + 1 >= $2 then now() + interval '15 minutes' else locked_until end,
          failed_logins = case when failed_logins + 1 >= $2 then 0 else failed_logins + 1 end
        where id = $1`, [user.id, MAX_TRIES],
      );
    }
    fail(401, "That email and password don't match.");
  }
  await one('update dosemates.users set failed_logins = 0, locked_until = null where id = $1', [user.id]);
  signIn(res, user);
  res.json(await session(user));
});

auth.post('/logout', (req, res) => { signOut(res); res.json({}); });
auth.get('/me', requireUser, async (req, res) => res.json(await session(req.user)));

export const family = Router();
family.use(requireUser);

// No letters or digits that are easy to mix up when read aloud.
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 10 }, () => LETTERS[randomInt(LETTERS.length)]).join('');

const profile = (body) => ({
  relation: text(body.relation, 'Your relation', { max: 30, optional: true }),
  face: oneOf(body.face, FACES, 'Picture'),
});

async function joinFamily(user, me, familyId) {
  const joined = await one(
    `update dosemates.users set family_id = $2, relation = $3, face = $4
    where id = $1 and family_id is null returning ${USER}`, [user.id, familyId, me.relation, me.face],
  );
  return joined ?? fail(409, "You're already in a family.");
}

family.post('/', async (req, res) => {
  if (req.user.family) fail(409, "You're already in a family.");
  const patientName = text(req.body.patientName, 'Their name', { max: 40 });
  const patientFace = oneOf(req.body.patientFace, FACES, 'Picture');
  const me = profile(req.body);
  const timezone = text(req.body.timezone, 'Time zone', { max: 60 });
  try { new Intl.DateTimeFormat('en', { timeZone: timezone }); } catch { fail(400, "Time zone isn't valid."); }
  const created = await one(
    `insert into dosemates.families (patient_name, patient_face, timezone, invite_code)
    values ($1, $2, $3, $4) returning id`, [patientName, patientFace, timezone, newCode()],
  );
  res.status(201).json(await session(await joinFamily(req.user, me, created.id)));
});

family.post('/join', async (req, res) => {
  if (req.user.family) fail(409, "You're already in a family.");
  const me = profile(req.body);
  const inviteCode = text(req.body.code, 'Invite code', { max: 20 }).toUpperCase().replace(/[\s-]/g, '');
  const found = await one('select id from dosemates.families where invite_code = $1', [inviteCode]);
  if (!found) fail(404, "We can't find a family with that code.");
  res.json(await session(await joinFamily(req.user, me, found.id)));
});

family.patch('/', requireFamily, async (req, res) => {
  const missedAfter = req.body.missedAfter === undefined ? null : whole(req.body.missedAfter, 'Minutes', 5, 240);
  const inviteCode = req.body.newCode === true ? newCode() : null;
  await one(
    `update dosemates.families set missed_after = coalesce($2, missed_after), invite_code = coalesce($3, invite_code)
    where id = $1`, [req.family.id, missedAfter, inviteCode],
  );
  res.json(await session(req.user));
});
