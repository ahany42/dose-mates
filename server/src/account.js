import { randomInt } from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { DUPLICATE, FAMILY, PET, USER, one, rows } from './db.js';
import {
  clearTries, fail, isId, limitTries, oneOf, requireFamily, requireUser, signIn, signOut, text, triesKey, whole,
} from './http.js';
import { nowIn } from './schedule.js';

const FACES = [
  'sara', 'omar', 'lina', 'adam', 'rose', 'sam', 'mona', 'zahra', 'maya', 'nora', 'jo', 'karim', 'leo', 'ziad', 'nabil',
  'yara', 'hana', 'dina', 'malik', 'salma', 'fouad', 'amina', 'youssef', 'layla',
];
const SPECIES = [
  'dog', 'labrador', 'dalmatian', 'husky', 'poodle', 'pug', 'cat', 'greycat', 'blackcat', 'whitecat', 'siamese',
  'rabbit', 'brownrabbit', 'hamster', 'guineapig', 'mouse', 'rat', 'chinchilla', 'ferret', 'hedgehog', 'squirrel',
  'parrot', 'budgie', 'bluebudgie', 'cockatiel', 'cockatoo', 'canary', 'pigeon', 'chicken', 'duck', 'goose',
  'tortoise', 'turtle', 'lizard', 'beardeddragon', 'chameleon', 'snake', 'cornsnake', 'frog', 'axolotl', 'goldfish',
  'betta', 'clownfish', 'snail', 'crab', 'spider', 'horse', 'donkey', 'cow', 'goat', 'sheep', 'camel',
  'llama',
];
const MAX_PETS = 30;
const MAX_TRIES = 8;
const MAX_JOINS = 10;

async function session(user) {
  const family = user.family && await one(`select ${FAMILY} from dosemates.families where id = $1`, [user.family]);
  const members = family
    ? await rows('select id, name, relation, face from dosemates.users where family_id = $1 order by created_at', [family.id]) : [];
  // Removed pets are kept, marked archived, so past doses still show their name.
  const pets = family ? await rows(`select ${PET} from dosemates.pets where family_id = $1 order by created_at`, [family.id]) : [];
  return {
    user: { id: user.id, name: user.name, email: user.email, relation: user.relation, face: user.face },
    family: family && { ...family, members, pets },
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
  const tries = triesKey(req, email, user);
  await limitTries(tries, MAX_TRIES);
  const ok = await bcrypt.compare(password, user?.password ?? DUMMY);
  if (!user || !ok) fail(401, "That email and password don't match.");
  await clearTries(tries);
  signIn(res, user);
  res.json(await session(user));
});

auth.post('/logout', async (req, res) => { await signOut(req, res); res.json({}); });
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
  const me = profile(req.body);
  const timezone = text(req.body.timezone, 'Time zone', { max: 60 });
  try { new Intl.DateTimeFormat('en', { timeZone: timezone }); } catch { fail(400, "Time zone isn't valid."); }
  // The medicines are for whoever starts the family, so it takes their name and picture.
  const created = await one(
    `insert into dosemates.families (patient_name, patient_face, timezone, invite_code, owner_id)
    values ($1, $2, $3, $4, $5) returning id`, [req.user.name, me.face, timezone, newCode(), req.user.id],
  );
  res.status(201).json(await session(await joinFamily(req.user, me, created.id)));
});

family.post('/join', async (req, res) => {
  if (req.user.family) fail(409, "You're already in a family.");
  const me = profile(req.body);
  const inviteCode = text(req.body.code, 'Invite code', { max: 20 }).toUpperCase().replace(/[\s-]/g, '');
  await limitTries(`join:${req.user.id}`, MAX_JOINS);
  const found = await one('select id from dosemates.families where invite_code = $1', [inviteCode]);
  if (!found) fail(404, "We can't find a family with that code.");
  res.json(await session(await joinFamily(req.user, me, found.id)));
});

family.patch('/', requireFamily, async (req, res) => {
  const missedAfter = req.body.missedAfter === undefined ? null : whole(req.body.missedAfter, 'Minutes', 5, 240);
  await one('update dosemates.families set missed_after = coalesce($2, missed_after) where id = $1', [req.family.id, missedAfter]);
  res.json(await session(req.user));
});

family.patch('/me', requireFamily, async (req, res) => {
  const face = oneOf(req.body.face, FACES, 'Picture');
  // Someone whose own medicines the family tracks has the same picture there.
  const user = await one(
    `with own as (
      update dosemates.families set patient_face = $2 where owner_id = $1 and patient_name = $3
    ) update dosemates.users set face = $2 where id = $1 returning ${USER}`, [req.user.id, face, req.user.name],
  );
  res.json(await session(user));
});

family.post('/pets', requireFamily, async (req, res) => {
  const name = text(req.body.name, "The pet's name", { max: 40 });
  const species = oneOf(req.body.species, SPECIES, 'Animal');
  const added = await one(
    `insert into dosemates.pets (family_id, name, species) select $1, $2, $3
    where (select count(*) from dosemates.pets where family_id = $1 and not archived) < $4 returning id`,
    [req.family.id, name, species, MAX_PETS],
  );
  if (!added) fail(409, `A family can have up to ${MAX_PETS} pets.`);
  res.status(201).json(await session(req.user));
});

family.delete('/pets/:id', requireFamily, async (req, res) => {
  const gone = isId(req.params.id) && await one(
    `with gone as (
      update dosemates.pets set archived = true where id = $2 and family_id = $1 and not archived returning id
    ), meds as (
      update dosemates.medicines set archived = true where family_id = $1 and pet_id in (select id from gone)
    ) select id from gone`, [req.family.id, req.params.id],
  );
  if (!gone) fail(404, 'That pet is no longer in your family.');
  res.json(await session(req.user));
});

family.delete('/members/:id', requireFamily, async (req, res) => {
  if (req.family.owner !== req.user.id) fail(403, 'Only the person who started the family can remove someone.');
  if (req.params.id === req.user.id) fail(400, "You can't remove yourself.");
  const today = nowIn(req.family.timezone).date;
  // They know the invite code, so it changes too. Their turns become nobody's and their own
  // medicines come off the schedule; doses already given stay on record.
  const gone = isId(req.params.id) && await one(
    `with gone as (
      update dosemates.users set family_id = null where id = $2 and family_id = $1 returning id
    ), code as (
      update dosemates.families set invite_code = $3 where id = $1 and exists (select 1 from gone)
    ), turns as (
      update dosemates.medicines set archived = archived or member_id is not distinct from $2, times = (
        select jsonb_agg(case when t ->> 'giver' = $2::text then t || '{"giver": null}' else t end order by n)
        from jsonb_array_elements(times) with ordinality as e(t, n)
      ) where family_id = $1 and exists (select 1 from gone)
        and (member_id = $2 or times @> jsonb_build_array(jsonb_build_object('giver', $2::text)))
    ), covers as (
      delete from dosemates.covers where family_id = $1 and user_id = $2 and date >= $4 and exists (select 1 from gone)
    ) select id from gone`, [req.family.id, req.params.id.toLowerCase(), newCode(), today],
  );
  if (!gone) fail(404, "That person isn't in your family.");
  res.json(await session(req.user));
});
