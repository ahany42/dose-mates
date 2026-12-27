// Dates are 'YYYY-MM-DD' and times 'HH:MM', both in the family's own time zone.
const DAY = 86400000;
const toMs = (date) => Date.parse(`${date}T00:00:00Z`);
const toDate = (ms) => new Date(ms).toISOString().slice(0, 10);

export const addDays = (date, n) => toDate(toMs(date) + n * DAY);
export const daysBetween = (a, b) => Math.round((toMs(b) - toMs(a)) / DAY);

export function nowIn(timezone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date()).map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

function addMonths(date, n) {
  const [y, m, d] = date.split('-').map(Number);
  const lastDay = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return toDate(Date.UTC(y, m - 1 + n, Math.min(d, lastDay)));
}

// First day after the course is over, or null when it isn't limited by days.
function endOf({ startDate, duration }) {
  if (duration.type === 'days') return addDays(startDate, duration.value);
  if (duration.type === 'weeks') return addDays(startDate, duration.value * 7);
  if (duration.type === 'months') return addMonths(startDate, duration.value);
  return null;
}

function isDoseDay({ startDate, frequency }, date) {
  if (frequency.type === 'interval') return daysBetween(startDate, date) % frequency.every === 0;
  if (frequency.type === 'weekdays') return frequency.weekdays.includes(new Date(toMs(date)).getUTCDay());
  return true;
}

// Every dose of one medicine between two dates, both included.
export function dosesOf(med, from, to) {
  const end = endOf(med);
  const limit = med.duration.type === 'doses' ? med.duration.value : Infinity;
  const times = [...med.times].sort((a, b) => a.time.localeCompare(b.time));
  const doses = [];
  // Only a dose limit needs counting from the start.
  let date = limit === Infinity && from > med.startDate ? from : med.startDate;
  for (let count = 0; date <= to && (!end || date < end); date = addDays(date, 1)) {
    if (!isDoseDay(med, date)) continue;
    for (const { time, giver } of times) {
      if (date === med.startDate && time < med.startTime) continue;
      if (count >= limit) return doses;
      count += 1;
      if (date >= from) doses.push({ date, time, giver, number: limit === Infinity ? null : count });
    }
  }
  return doses;
}

// The last day of the course, or null when it is ongoing.
export function lastDayOf(med) {
  const end = endOf(med);
  if (end) return addDays(end, -1);
  if (med.duration.type !== 'doses') return null;
  // A dose falls at least once every max(every, 7) days, plus the shortened first day.
  const span = (med.duration.value + 1) * Math.max(med.frequency.every || 1, 7);
  return dosesOf(med, med.startDate, addDays(med.startDate, span)).at(-1)?.date ?? null;
}
