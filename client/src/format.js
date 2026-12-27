const utc = (date) => new Date(`${date}T00:00:00Z`);
const show = (date, options) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(utc(date));

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const addDays = (date, n) => new Date(utc(date).getTime() + n * 86400000).toISOString().slice(0, 10);
export const weekday = (date) => WEEKDAYS[utc(date).getUTCDay()];
export const longDate = (date) => show(date, { day: 'numeric', month: 'long' });
export const fullDate = (date) => show(date, { day: 'numeric', month: 'long', year: 'numeric' });
export const shortDay = (date) => `${weekday(date).slice(0, 3)} ${utc(date).getUTCDate()}`;

export function clock(time) {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
export const clockAt = (iso, timezone) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: timezone }).format(new Date(iso));

export const list = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function frequencyText({ frequency }) {
  if (frequency.type === 'interval') return `Every ${frequency.every} days`;
  if (frequency.type === 'weekdays') return `Every ${list([...frequency.weekdays].sort().map((d) => WEEKDAYS[d]))}`;
  return 'Every day';
}
export function durationText({ duration }) {
  if (duration.type === 'ongoing') return 'ongoing';
  if (duration.type === 'doses') return `${plural(duration.value, 'time')} in total`;
  return `for ${plural(duration.value, duration.type.slice(0, -1))}`;
}
export const amountText = (d) => [d.amount, d.strength].filter(Boolean).join(', ');
export const foodText = { with: 'Give it with food.', without: 'Give it without food.', either: '' };

const minutes = ({ date, time }) => Date.parse(`${date}T${time}:00Z`) / 60000;
// Minutes since a dose was due; negative while it is still to come.
export const lateBy = (dose, now) => minutes(now) - minutes(dose);
export const dosePath = (d) => `/dose/${d.medicine}/${d.date}/${d.time.replace(':', '')}`;
export const sameDose = (a, b) => a.medicine === b.medicine && a.date === b.date && a.time === b.time;
// The member the family was started for, or undefined when that person has no account.
export const patientOf = (family) => family.members.find((m) => m.id === family.owner && m.name === family.patientName);
// Who takes a medicine: a pet, a member, or else the person the family was started for.
export function takerOf(family, { pet, member }) {
  if (member) {
    const found = family.members.find((m) => m.id === member);
    return { name: found?.name ?? 'Someone', face: found?.face ?? family.patientFace };
  }
  if (!pet) return { name: family.patientName, face: family.patientFace };
  const found = family.pets.find((p) => p.id === pet);
  return { name: found?.name ?? 'your pet', face: found?.species ?? 'dog' };
}

// What a missed dose's notification says: who hasn't taken it, and whose turn it was to give it.
export function missedText(family, me, dose) {
  const taker = dose.pet ? null : dose.member ?? patientOf(family)?.id;
  const giver = family.members.find((m) => m.id === dose.giver);
  let turn = '';
  if (!dose.giver) turn = 'Nobody is down to give it.';
  else if (dose.giver === taker) turn = ''; // They take it themselves.
  else if (dose.giver === me) turn = "It's your turn to give it.";
  else if (giver) turn = `It's ${giver.name}'s turn to give it.`;
  return {
    title: `${taker && taker === me ? "You haven't" : `${takerOf(family, dose).name} hasn't`} taken ${dose.name}`,
    body: [amountText(dose) && `${amountText(dose)}.`, `Was due at ${clock(dose.time)}.`, turn].filter(Boolean).join(' '),
  };
}
