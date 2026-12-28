import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, useApi } from '../api.js';
import { Face, Icon } from '../Art.jsx';
import { WEEKDAYS, amountText, clock, durationText, foodLabel, frequencyText, fullDate, list } from '../format.js';
import { Chips, Confirm, Empty, Field, Problem, useAction, useFamily } from '../parts.jsx';

const localToday = (timezone) => new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

// Usual times for each number of doses a day.
const USUAL_TIMES = {
  1: ['08:00'], 2: ['08:00', '20:00'], 3: ['08:00', '14:00', '20:00'], 4: ['08:00', '12:00', '17:00', '22:00'],
};

function MedicineForm({ med, onDone }) {
  const { family, user, pets, nameOf, patient, several } = useFamily();
  const [query] = useSearchParams();
  const { busy, error, run } = useAction();
  const [removing, setRemoving] = useState(false);
  // The person or pet whose link was followed, or else yourself.
  const firstTaker = () => {
    const pet = pets.find((p) => p.id === query.get('pet'))?.id ?? null;
    const member = family.members.find((m) => m.id === query.get('member'))?.id ?? user.id;
    return { pet, member: pet ? null : member };
  };
  const [form, setForm] = useState(() => (med ? { ...med, member: med.member ?? (med.pet ? null : patient?.id ?? null) } : {
    ...firstTaker(),
    name: '', strength: '', amount: '', food: 'either', startDate: localToday(family.timezone),
    times: [{ time: '08:00', giver: user.id }],
    frequency: { type: 'daily', every: 2, weekdays: [] }, duration: { type: 'ongoing', value: 7 },
  }));
  const set = (patch) => setForm((old) => ({ ...old, ...patch }));
  const pickTaker = (id) => {
    const isPet = pets.some((p) => p.id === id);
    set({ pet: isPet ? id : null, member: isPet ? null : id || null });
  };
  const text = (key) => ({ id: `med-${key}`, value: form[key], onChange: (e) => set({ [key]: e.target.value }) });
  const setTime = (i, patch) => set({ times: form.times.map((t, n) => (n === i ? { ...t, ...patch } : t)) });
  const { frequency, duration } = form;
  const byLength = ['days', 'weeks', 'months'].includes(duration.type);
  const number = (value) => (value === '' ? '' : Number(value));

  const addTime = () => {
    const free = ['08:00', '14:00', '20:00', '12:00', '17:00', '22:00'].find((t) => !form.times.some((x) => x.time === t)) ?? '';
    set({ times: [...form.times, { time: free, giver: user.id }] });
  };
  // Usual times are swapped for the new set; times someone chose are kept.
  const setTimesADay = (count) => {
    const { times } = form;
    if (count === Math.min(times.length, 4)) return; // 4 stands for 4 or more.
    const untouched = times.every((t, i) => t.time === USUAL_TIMES[times.length]?.[i]);
    const kept = untouched ? [] : times.slice(0, count).map((t) => t.time);
    const extra = [...USUAL_TIMES[count], '08:00', '14:00', '20:00', '12:00', '17:00', '22:00'];
    const next = [...kept, ...[...new Set(extra)].filter((t) => !kept.includes(t))].slice(0, count);
    set({ times: next.map((time, i) => ({ time, giver: times[i] ? times[i].giver : user.id })) });
  };
  const setLength = (key) => {
    if (key === 'ongoing') return set({ duration: { type: 'ongoing', value: 1 } });
    if (key === 'doses') return set({ duration: { type: 'doses', value: duration.type === 'doses' ? duration.value : 10 } });
    return set({ duration: byLength ? duration : { type: 'days', value: 7 } });
  };
  const submit = (event) => {
    event.preventDefault();
    run(async () => {
      await api(med ? `/medicines/${med.id}` : '/medicines', { method: med ? 'PUT' : 'POST', body: form });
      onDone();
    });
  };
  const remove = async () => { await api(`/medicines/${med.id}`, { method: 'DELETE' }); onDone(); };

  const ready = form.times.every((t) => t.time) && duration.value && frequency.every && (frequency.type !== 'weekdays' || frequency.weekdays.length > 0);
  return (
    <>
    <form className="med-form" onSubmit={submit}>
      <section className="card">
        <h2>Medicine</h2>
        {several && (
          <div className="field"><label htmlFor="med-taker">For</label>
            <select id="med-taker" value={form.pet ?? form.member ?? ''} onChange={(e) => pickTaker(e.target.value)}>
              {!patient && <option value="">{family.patientName}</option>}
              {family.members.map((m) => <option key={m.id} value={m.id}>{nameOf(m.id)}</option>)}
              {pets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select></div>
        )}
        <Field label="Name" {...text('name')} maxLength={80} required />
        <div className="halves"><Field label="Dose" {...text('strength')} placeholder="500 mg" maxLength={40} /><Field label="Amount" {...text('amount')} placeholder="1 tablet" maxLength={40} /></div>
        <div className="group"><span className="label">Food</span><Chips label="Food" value={form.food} onChange={(food) => set({ food })} options={[['with', 'With'], ['without', 'Without'], ['either', 'Either']]} /></div>
        <Field label="First day" type="date" {...text('startDate')} required />
      </section>

      <section className="card">
        <h2>Schedule</h2>
        <div className="group"><span className="label">How often</span>
          <Chips label="How often" value={frequency.type} onChange={(type) => set({ frequency: { ...frequency, every: Math.max(2, frequency.every || 2), type } })} options={[['daily', 'Daily'], ['interval', 'Interval'], ['weekdays', 'Weekly']]} />
          {frequency.type === 'interval' && <label className="unit">Every<input type="number" aria-label="Days between doses" min="2" max="90" required value={frequency.every} onChange={(e) => set({ frequency: { ...frequency, every: number(e.target.value) } })} />days</label>}
          {frequency.type === 'weekdays' && <div className="week-chips"><Chips many label="Days of the week" value={frequency.weekdays} onChange={(weekdays) => set({ frequency: { ...frequency, weekdays } })} options={WEEKDAYS.map((d, i) => [i, d.slice(0, 2), d])} /></div>}
        </div>

        <div className="group"><span className="label">Times a day</span>
          <Chips label="Times a day" value={Math.min(form.times.length, 4)} onChange={setTimesADay} options={[[1, '1'], [2, '2'], [3, '3'], [4, '4+']]} />
          {form.times.map((t, i) => (
            <div className="halves" key={i}>
              <div className="field">{i === 0 && <label htmlFor="time-0">Time</label>}
                <input id={`time-${i}`} type="time" aria-label={`Time ${i + 1}`} value={t.time} required onChange={(e) => setTime(i, { time: e.target.value })} />
              </div>
              <div className="field">{i === 0 && <label htmlFor="giver-0">Given by</label>}
                <select id={`giver-${i}`} aria-label={`Who gives dose ${i + 1}`} value={t.giver ?? ''} onChange={(e) => setTime(i, { giver: e.target.value || null })}>
                  <option value="">Nobody yet</option>{family.members.map((m) => <option key={m.id} value={m.id}>{nameOf(m.id)}</option>)}
                </select>
              </div>
            </div>
          ))}
          {form.times.length >= 4 && (
            <div className="halves">
              <button type="button" className="link" disabled={form.times.length >= 12} onClick={addTime}>Add time</button>
              <button type="button" className="link" onClick={() => set({ times: form.times.slice(0, -1) })}>Remove last</button>
            </div>
          )}
        </div>

        <div className="group"><span className="label">How long</span>
          <Chips label="How long" value={byLength ? 'time' : duration.type} onChange={setLength} options={[['ongoing', 'Ongoing'], ['time', 'Time'], ['doses', 'Doses']]} />
          {byLength && <div className="halves"><input type="number" aria-label="Length" min="1" max={{ days: 730, weeks: 104, months: 24 }[duration.type]} required value={duration.value} onChange={(e) => set({ duration: { ...duration, value: number(e.target.value) } })} />
            <select aria-label="Unit" value={duration.type} onChange={(e) => set({ duration: { ...duration, type: e.target.value } })}><option value="days">days</option><option value="weeks">weeks</option><option value="months">months</option></select></div>}
          {duration.type === 'doses' && <label className="unit"><input type="number" aria-label="Doses in total" min="1" max="1000" required value={duration.value} onChange={(e) => set({ duration: { ...duration, value: number(e.target.value) } })} />doses in total</label>}
        </div>
      </section>

      <div className="med-end">
        {ready && <p className="summary">{frequencyText(form)} at {list(form.times.map((t) => t.time).sort().map(clock))}, {durationText(form)}.</p>}
        <Problem>{error}</Problem>
        <div className="halves"><Link className="btn ghost" to="/medicines">Cancel</Link><button className="btn" disabled={busy}>Save</button></div>
        {med && <button type="button" className="link" aria-haspopup="dialog" onClick={() => setRemoving(true)}>Remove this medicine</button>}
      </div>
    </form>
    {removing && (
      <Confirm danger title={`Remove ${med.name}?`} text="It comes off the schedule for everyone. Doses already given stay on record."
        action="Remove" doing="Removing…" onConfirm={remove} onClose={() => setRemoving(false)} />
    )}
    </>
  );
}

export default function Medicines() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { family, nameOf, taker, isMine, several } = useFamily();
  const [mine, setMine] = useState(false);
  const { data, error, reload } = useApi('/medicines');
  if (!data) return <Problem>{error}</Problem>;

  const med = id && id !== 'new' ? data.find((m) => m.id === id) : null;
  const today = localToday(family.timezone);
  const ended = (m) => m.lastDate && m.lastDate < today;
  const done = () => { reload(); navigate('/medicines'); };
  const shown = several && mine ? data.filter(isMine) : data;
  const sorted = [...shown].sort((a, b) => !!ended(a) - !!ended(b));

  if (med || id === 'new') {
    return (
      <>
        <header className="top"><Link className="round" to="/medicines" aria-label="Back to medicines"><Icon name="back" /></Link>
          <div className="grow"><h1>{med ? `Change ${med.name}` : 'Add a medicine'}</h1></div></header>
        <MedicineForm key={id} med={med} onDone={done} />
      </>
    );
  }
  return (
    <>
      <header className="top"><div className="grow"><h1>{several ? 'Medicines' : `${family.patientName}'s medicines`}</h1>{data.length > 0 && <p>{shown.length === 1 ? '1 medicine' : `${shown.length} medicines`}</p>}</div><Face who={family.patientFace} size={76} /></header>
      <Problem>{error}</Problem>
      {data.length ? (
        <>
          <Link className="btn start-link" to="/medicines/new"><Icon name="plus" />Add a medicine</Link>
          {several && <Chips label="Whose medicines" value={mine} onChange={setMine} options={[[false, 'Everyone'], [true, 'Mine']]} />}
          {!shown.length && <Empty icon="pill" title="Nothing for you" text="None of the family's medicines are for you." />}
          <section className="med-list">
            {sorted.map((m) => (
              <Link key={m.id} to={`/medicines/${m.id}`} className="med">
                <span className="taker">{several && <Face who={taker(m).face} size={44} />}<span><strong>{m.name}</strong><small>{several && `${taker(m).name}${amountText(m) && ', '}`}{amountText(m)}</small>{foodLabel[m.food] && <small>{foodLabel[m.food]}</small>}</span></span>
                <span>{frequencyText(m)}<small>{list(m.times.map((t) => clock(t.time)))}</small></span>
                <span>{ended(m) ? 'Finished' : m.duration.type === 'ongoing' ? 'Ongoing' : `Until ${fullDate(m.lastDate)}`}
                  <small>{ended(m) ? fullDate(m.lastDate) : list([...new Set(m.times.map((t) => (t.giver ? nameOf(t.giver) : 'Nobody yet')))])}</small></span>
              </Link>
            ))}
          </section>
        </>
      ) : (
        <Empty icon="pill" title="No medicines yet" text={`Add what ${several ? 'anyone in the family' : family.patientName} takes and when. The doses then show up in Today and Week.`}>
          <Link className="btn" to="/medicines/new"><Icon name="plus" />Add a medicine</Link>
        </Empty>
      )}
    </>
  );
}
