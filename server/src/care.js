import { Router } from 'express';
import { DUPLICATE, MEDICINE, one, rows } from './db.js';
import { fail, text, whole, oneOf, isId, isoDate, clock, requireUser, requireFamily } from './http.js';
import { addDays, daysBetween, dosesOf, lastDayOf, nowIn } from './schedule.js';

export const care = Router();
care.use(requireUser, requireFamily);

async function memberId(value, familyId) {
  if (value === null || value === undefined || value === '') return null;
  const member = isId(value) && await one('select id from dosemates.users where id = $1 and family_id = $2', [value, familyId]);
  return member ? member.id : fail(400, "That person isn't in your family.");
}

async function petId(value, familyId) {
  if (value === null || value === undefined || value === '') return null;
  const pet = isId(value) && await one('select id from dosemates.pets where id = $1 and family_id = $2 and not archived', [value, familyId]);
  return pet ? pet.id : fail(400, "That pet isn't in your family.");
}

async function readMedicine(body, familyId) {
  if (!Array.isArray(body.times) || !body.times.length || body.times.length > 12) fail(400, 'Add between 1 and 12 times a day.');
  const times = [];
  for (const t of body.times) times.push({ time: clock(t?.time, 'Time'), giver: await memberId(t.giver, familyId) });
  times.sort((a, b) => a.time.localeCompare(b.time));
  if (new Set(times.map((t) => t.time)).size !== times.length) fail(400, 'Two of the times are the same.');

  const frequency = { type: oneOf(body.frequency?.type, ['daily', 'interval', 'weekdays'], 'How often'), every: 1, weekdays: [] };
  if (frequency.type === 'interval') frequency.every = whole(body.frequency.every, 'Days between doses', 2, 90);
  if (frequency.type === 'weekdays') {
    const days = body.frequency.weekdays;
    if (!Array.isArray(days) || !days.length) fail(400, 'Pick at least one day of the week.');
    frequency.weekdays = [...new Set(days.map((d) => whole(d, 'Day of the week', 0, 6)))].sort();
  }

  const duration = { type: oneOf(body.duration?.type, ['ongoing', 'days', 'weeks', 'months', 'doses'], 'How long'), value: 1 };
  const most = { days: 730, weeks: 104, months: 24, doses: 1000 }[duration.type];
  if (most) duration.value = whole(body.duration.value, 'How long', 1, most);

  // A medicine is for a pet or a person, never both.
  const pet = await petId(body.pet, familyId);
  return {
    pet, member: pet ? null : await memberId(body.member, familyId),
    name: text(body.name, 'Medicine name'),
    strength: text(body.strength, 'Dose', { max: 40, optional: true }),
    amount: text(body.amount, 'How much', { max: 40, optional: true }),
    food: oneOf(body.food, ['with', 'without', 'either'], 'Food'),
    startDate: isoDate(body.startDate, 'Start date'),
    times, frequency, duration,
  };
}

const showMedicine = ({ startTime, archived, ...med }) => ({ ...med, lastDate: lastDayOf({ ...med, startTime }) });

async function findMedicine(id, familyId) {
  const med = isId(id) && await one(
    `select ${MEDICINE} from dosemates.medicines where id = $1 and family_id = $2 and not archived`, [id, familyId],
  );
  return med || fail(404, 'That medicine is no longer on the list.');
}

care.get('/medicines', async (req, res) => {
  const list = await rows(
    `select ${MEDICINE} from dosemates.medicines where family_id = $1 and not archived order by lower(name)`, [req.family.id],
  );
  res.json(list.map(showMedicine));
});

// Doses earlier today than the moment a medicine is added were never due.
const startTimeFor = (startDate, family) => {
  const now = nowIn(family.timezone);
  if (Math.abs(daysBetween(now.date, startDate)) > 730) fail(400, 'Pick a start date within two years of today.');
  return startDate === now.date ? now.time : '00:00';
};

const columns = (m) => [
  m.name, m.strength, m.amount, m.food, JSON.stringify(m.times), JSON.stringify(m.frequency), JSON.stringify(m.duration),
  m.startDate, m.startTime, m.pet, m.member,
];

care.post('/medicines', async (req, res) => {
  const data = await readMedicine(req.body, req.family.id);
  data.startTime = startTimeFor(data.startDate, req.family);
  const med = await one(
    `insert into dosemates.medicines
      (family_id, name, strength, amount, food, times, frequency, duration, start_date, start_time, pet_id, member_id)
    values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) returning ${MEDICINE}`, [req.family.id, ...columns(data)],
  );
  res.status(201).json(showMedicine(med));
});

care.put('/medicines/:id', async (req, res) => {
  const med = await findMedicine(req.params.id, req.family.id);
  const data = await readMedicine(req.body, req.family.id);
  data.startTime = data.startDate === med.startDate ? med.startTime : startTimeFor(data.startDate, req.family);
  const saved = await one(
    `update dosemates.medicines set name = $2, strength = $3, amount = $4, food = $5, times = $6,
      frequency = $7, duration = $8, start_date = $9, start_time = $10, pet_id = $11, member_id = $12
    where id = $1 returning ${MEDICINE}`, [med.id, ...columns(data)],
  );
  res.json(showMedicine(saved));
});

care.delete('/medicines/:id', async (req, res) => {
  const med = await findMedicine(req.params.id, req.family.id);
  await one('update dosemates.medicines set archived = true where id = $1', [med.id]);
  res.json({});
});

// Every dose a family has in these days, with who gives it and what was done.
export async function scheduleOf(familyId, from, days) {
  const to = addDays(from, days - 1);
  const range = [familyId, from, to];
  const [meds, doses, covers] = await Promise.all([
    rows(`select ${MEDICINE} from dosemates.medicines where family_id = $1`, [familyId]),
    rows(`select medicine_id as medicine, date, time, status, by_user as by, at
      from dosemates.doses where family_id = $1 and date between $2 and $3`, range),
    rows(`select medicine_id as medicine, date, time, user_id as "user"
      from dosemates.covers where family_id = $1 and date between $2 and $3`, range),
  ]);
  const key = (m, date, time) => `${m}|${date}|${time}`;
  const doseAt = new Map(doses.map((d) => [key(d.medicine, d.date, d.time), d]));
  const coverAt = new Map(covers.map((c) => [key(c.medicine, c.date, c.time), c]));
  const items = [];
  for (const med of meds) {
    const show = (d) => {
      const k = key(med.id, d.date, d.time);
      const done = doseAt.get(k);
      const cover = coverAt.get(k);
      doseAt.delete(k);
      items.push({
        medicine: med.id, pet: med.pet, member: med.member, name: med.name, strength: med.strength, amount: med.amount, food: med.food,
        date: d.date, time: d.time, giver: cover ? cover.user : d.giver ?? null,
        number: d.number ?? null, total: med.duration.type === 'doses' ? med.duration.value : null,
        status: done?.status ?? 'due', by: done?.by ?? null, at: done?.at ?? null,
      });
    };
    if (!med.archived) dosesOf(med, from, to).forEach(show);
    // Keep what was really given, even if the medicine was changed or removed since.
    for (const d of [...doseAt.values()]) if (d.medicine === med.id) show({ date: d.date, time: d.time, giver: d.by });
  }
  items.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time) || a.name.localeCompare(b.name));
  return items;
}

care.get('/schedule', async (req, res) => {
  const now = nowIn(req.family.timezone);
  const from = req.query.from === undefined ? now.date : isoDate(req.query.from, 'Start');
  const days = whole(Number(req.query.days ?? 1), 'Days', 1, 14);
  if (Math.abs(daysBetween(now.date, from)) > 800) fail(400, 'That date is too far away.');
  res.json({ now, from, days, items: await scheduleOf(req.family.id, from, days) });
});

export async function readSlot(req) {
  const med = await findMedicine(req.body.medicine, req.family.id);
  const date = isoDate(req.body.date, 'Date');
  const time = clock(req.body.time, 'Time');
  return { med, slot: { medicine: med.id, date, time } };
}
const requireScheduled = (med, { date, time }) => {
  if (!dosesOf(med, date, date).some((d) => d.time === time)) fail(409, 'That dose is no longer on the schedule.');
};

care.post('/doses', async (req, res) => {
  const { med, slot } = await readSlot(req);
  const status = oneOf(req.body.status, ['given', 'skipped'], 'Status');
  if (slot.date > nowIn(req.family.timezone).date) fail(400, "That dose isn't due yet.");
  requireScheduled(med, slot);
  try {
    // The table's key is medicine, date and time, so a dose can only be recorded once.
    const dose = await one(
      `insert into dosemates.doses (family_id, medicine_id, date, time, status, by_user)
      values ($1, $2, $3, $4, $5, $6) returning status, by_user as by, at`,
      [req.family.id, med.id, slot.date, slot.time, status, req.user.id],
    );
    res.status(201).json(dose);
  } catch (error) {
    if (error.code !== DUPLICATE) throw error;
    const first = await one(
      `select d.status, u.id, u.name from dosemates.doses d join dosemates.users u on u.id = d.by_user
      where d.medicine_id = $1 and d.date = $2 and d.time = $3`, [med.id, slot.date, slot.time],
    );
    const who = first?.id === req.user.id ? 'You' : first?.name ?? 'Someone';
    fail(409, `${who} already marked this dose as ${first?.status ?? 'given'}.`);
  }
});

care.post('/doses/undo', async (req, res) => {
  const { slot } = await readSlot(req);
  const undone = await one(
    `delete from dosemates.doses where medicine_id = $1 and date = $2 and time = $3 and by_user = $4
    returning medicine_id`, [slot.medicine, slot.date, slot.time, req.user.id],
  );
  if (!undone) fail(403, 'Only the person who marked a dose can undo it.');
  res.json({});
});

care.put('/covers', async (req, res) => {
  const { med, slot } = await readSlot(req);
  requireScheduled(med, slot);
  const user = await memberId(req.body.user, req.family.id);
  await one(
    `insert into dosemates.covers (family_id, medicine_id, date, time, user_id) values ($1, $2, $3, $4, $5)
    on conflict (medicine_id, date, time) do update set user_id = excluded.user_id`,
    [req.family.id, med.id, slot.date, slot.time, user],
  );
  res.json({});
});
