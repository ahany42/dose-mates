import { createHash, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { generateVAPIDKeys, sendNotification } from 'web-push';
import { FAMILY, PET, one, rows } from './db.js';
import { fail, requireFamily, requireUser, text } from './http.js';
import { readSlot, scheduleOf } from './care.js';
import { addDays, daysBetween, nowIn } from './schedule.js';

// Reminders stop this many minutes after a dose was due.
const LATEST = 240;
const SNOOZE = 15;
const MAX_DEVICES = 10;

// The server posts to these addresses, so only the browsers' own push services are allowed.
const SERVICES = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;
function readEndpoint(value) {
  const url = URL.parse(text(value, 'Device', { max: 1000 }));
  if (url?.protocol !== 'https:' || url.port || url.username || !SERVICES.test(url.hostname)) {
    fail(400, "This browser's notifications aren't supported.");
  }
  return url.href;
}
const readKey = (value, bytes) => {
  const key = text(value, 'Device key', { max: 200 });
  return /^[\w-]+=*$/.test(key) && Buffer.from(key, 'base64url').length === bytes ? key : fail(400, "Device key isn't valid.");
};

const secret = async (key) => (await one('select value from dosemates.secrets where key = $1', [key]))?.value;

// The key pair that proves to the push services who is sending. Made once, the first time it is needed.
let vapid;
async function vapidKeys() {
  if (vapid) return vapid;
  let saved = await secret('vapid');
  if (!saved) {
    await rows("insert into dosemates.secrets (key, value) values ('vapid', $1) on conflict (key) do nothing", [
      JSON.stringify(generateVAPIDKeys())]);
    saved = await secret('vapid');
  }
  vapid = JSON.parse(saved);
  return vapid;
}

function clock(time) {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

function message({ family, members, pets }, me, dose, stage) {
  const person = (id) => members.find((m) => m.id === id);
  // Older medicines without a member belong to whoever the family was started for.
  const owner = members.find((m) => m.id === family.owner && m.name === family.patientName);
  const taker = dose.pet ? null : dose.member ?? owner?.id;
  const mine = !!taker && taker === me;
  const name = dose.pet ? pets.find((p) => p.id === dose.pet)?.name ?? 'Your pet' : person(taker)?.name ?? family.patientName;
  const amount = [dose.amount, dose.strength].filter(Boolean).join(', ');
  if (stage === 'due') {
    return { title: mine ? 'Time for your medicine' : `Time for ${name}'s medicine`, body: [dose.name, amount].filter(Boolean).join(', ') };
  }
  let turn = '';
  if (!dose.giver) turn = 'Nobody is down to give it.';
  else if (dose.giver === taker) turn = ''; // They take it themselves.
  else if (dose.giver === me) turn = "It's your turn to give it.";
  else if (person(dose.giver)) turn = `It's ${person(dose.giver).name}'s turn to give it.`;
  return {
    title: `${mine ? "You haven't" : `${name} hasn't`} taken ${dose.name}`,
    body: [amount && `${amount}.`, `Was due at ${clock(dose.time)}.`, turn].filter(Boolean).join(' '),
  };
}

// True when the push service took it, false when it's worth trying again, null when the device is gone.
async function send(device, payload) {
  try {
    const { publicKey, privateKey } = await vapidKeys();
    await sendNotification(
      { endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth } }, JSON.stringify(payload),
      { vapidDetails: { subject: 'https://dose-mates.vercel.app', publicKey, privateKey }, TTL: 3600, urgency: 'high', timeout: 8000 },
    );
    return true;
  } catch (error) {
    if (error.statusCode === 404 || error.statusCode === 410) {
      await rows('delete from dosemates.push_devices where endpoint = $1', [device.endpoint]);
      return null;
    }
    console.error('Notification failed:', error.statusCode ?? error.message);
    return false;
  }
}

const slotKey = (user, d) => `${user}|${d.medicine}|${d.date}|${d.time}`;

async function remind(family) {
  const now = nowIn(family.timezone);
  const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  const late = (d) => daysBetween(d.date, now.date) * 1440 + minutes(now.time) - minutes(d.time);
  // Yesterday too, for doses due shortly before midnight.
  const items = await scheduleOf(family.id, addDays(now.date, -1), 2);
  const due = items.filter((d) => d.status === 'due' && late(d) >= 0 && late(d) <= LATEST);
  if (!due.length) return 0;

  const [members, pets, devices, snoozes] = await Promise.all([
    rows('select id, name from dosemates.users where family_id = $1', [family.id]),
    rows(`select ${PET} from dosemates.pets where family_id = $1`, [family.id]),
    rows(`select d.endpoint, d.p256dh, d.auth, d.user_id as "user" from dosemates.push_devices d
      join dosemates.users u on u.id = d.user_id where u.family_id = $1`, [family.id]),
    rows(`select s.user_id as "user", s.medicine_id as medicine, s.date, s.time, s.until <= now() as over from dosemates.push_snoozes s
      join dosemates.users u on u.id = s.user_id where u.family_id = $1`, [family.id]),
  ]);
  const snoozed = new Map(snoozes.map((s) => [slotKey(s.user, s), s]));
  const wanted = [];
  for (const dose of due) {
    const stage = late(dose) >= family.missedAfter ? 'missed' : 'due';
    for (const user of new Set(devices.map((d) => d.user))) {
      const snooze = snoozed.get(slotKey(user, dose));
      const mine = !dose.giver || dose.giver === user;
      if (snooze ? snooze.over : stage === 'missed' || mine) wanted.push({ user, dose, stage, again: !!snooze });
    }
  }
  if (!wanted.length) return 0;

  // Whoever writes the row sends the message, so two runs at once can't both send it.
  const slots = (list) => ['user', 'medicine', 'date', 'time'].map((k) => list.map((w) => (k === 'user' ? w.user : w.dose[k])));
  const again = wanted.filter((w) => w.again);
  const woken = again.length ? await rows(
    `delete from dosemates.push_snoozes s using unnest($1::uuid[], $2::uuid[], $3::text[], $4::text[]) as w (u, m, d, t)
    where s.user_id = w.u and s.medicine_id = w.m and s.date = w.d and s.time = w.t and s.until <= now()
    returning s.user_id as "user", s.medicine_id as medicine, s.date, s.time`, slots(again),
  ) : [];
  const claimed = await rows(
    `insert into dosemates.push_sent (user_id, medicine_id, date, time, stage)
    select * from unnest($1::uuid[], $2::uuid[], $3::text[], $4::text[], $5::text[])
    on conflict do nothing returning user_id as "user", medicine_id as medicine, date, time`,
    [...slots(wanted), wanted.map((w) => w.stage)],
  );
  const wokenKeys = new Set(woken.map((r) => slotKey(r.user, r)));
  const claimedKeys = new Set(claimed.map((r) => slotKey(r.user, r)));

  let sent = 0;
  await Promise.all(wanted.map(async ({ user, dose, stage, again: wake }) => {
    const key = slotKey(user, dose);
    if (!(wake ? wokenKeys : claimedKeys).has(key)) return;
    const payload = {
      ...message({ family, members, pets }, user, dose, stage),
      tag: `${dose.medicine}|${dose.date}|${dose.time}`, path: `/dose/${dose.medicine}/${dose.date}/${dose.time.replace(':', '')}`,
    };
    const results = await Promise.all(devices.filter((d) => d.user === user).map((d) => send(d, payload)));
    if (results.includes(true)) sent += 1;
    else if (results.includes(false)) {
      // Nothing got through, so the next run tries again.
      await rows(
        'delete from dosemates.push_sent where user_id = $1 and medicine_id = $2 and date = $3 and time = $4 and stage = $5',
        [user, dose.medicine, dose.date, dose.time, stage],
      );
    }
  }));
  return sent;
}

export const push = Router();

// The database calls this every 5 minutes; see migrations/push_schedule.sql.
push.post('/run', async (req, res) => {
  const hash = (value) => createHash('sha256').update(value).digest();
  const expected = await secret('reminders');
  if (!expected || !timingSafeEqual(hash(req.get('authorization') ?? ''), hash(`Bearer ${expected}`))) fail(401, 'Not allowed.');
  const families = await rows(
    `select ${FAMILY} from dosemates.families where id in (
      select u.family_id from dosemates.users u join dosemates.push_devices d on d.user_id = u.id)`,
  );
  let sent = 0;
  for (const family of families) {
    // One family's trouble shouldn't cost the others their reminders.
    try { sent += await remind(family); } catch (error) { console.error('Reminders failed:', error); }
  }
  res.json({ sent });
});

push.use(requireUser);

push.get('/key', async (req, res) => res.json({ key: (await vapidKeys()).publicKey }));

push.post('/devices', async (req, res) => {
  const endpoint = readEndpoint(req.body.endpoint);
  const p256dh = readKey(req.body.keys?.p256dh, 65);
  const auth = readKey(req.body.keys?.auth, 16);
  await rows(
    `insert into dosemates.push_devices (endpoint, user_id, p256dh, auth) values ($1, $2, $3, $4)
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, created_at = now()`,
    [endpoint, req.user.id, p256dh, auth],
  );
  await rows(
    `delete from dosemates.push_devices where endpoint in (
      select endpoint from dosemates.push_devices where user_id = $1 order by created_at desc offset $2)`, [req.user.id, MAX_DEVICES],
  );
  res.status(201).json({});
});

push.post('/snooze', requireFamily, async (req, res) => {
  const { slot } = await readSlot(req);
  await rows(
    `insert into dosemates.push_snoozes (user_id, medicine_id, date, time, until)
    values ($1, $2, $3, $4, now() + make_interval(mins => $5))
    on conflict (user_id, medicine_id, date, time) do update set until = excluded.until`,
    [req.user.id, slot.medicine, slot.date, slot.time, SNOOZE],
  );
  res.json({});
});
