import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../api.js';
import { Face, Icon, PEOPLE } from '../Art.jsx';
import { addDays, clock, dosePath, foodLabel, lateBy, longDate, shortDay, weekday } from '../format.js';
import { Empty, Problem, cover, useAction, useFamily } from '../parts.jsx';

export default function Week() {
  const { family, user, person, nameOf, taker } = useFamily();
  const [from, setFrom] = useState(null);
  const shown = useRef(null); // The week on screen stays until the next one arrives.
  const { data, error, reload } = useApi(`/schedule?days=7${from ? `&from=${from}` : ''}`, shown.current);
  shown.current = data;
  const action = useAction();
  if (!data) return <Problem>{error}</Problem>;

  const { now } = data;
  const days = Array.from({ length: 7 }, (_, i) => addDays(data.from, i));
  const rows = new Map();
  for (const d of data.items) {
    const key = `${d.time}|${d.name}|${d.medicine}`;
    if (!rows.has(key)) rows.set(key, { name: d.name, pet: d.pet, member: d.member, food: d.food, time: d.time, cells: {} });
    rows.get(key).cells[d.date] = d;
  }
  const gap = data.items.find((d) => d.status === 'due' && !d.giver && lateBy(d, now) < family.missedAfter);
  const take = (dose) => action.run(async () => { await cover(dose, user.id); await reload(); });

  const cell = (d) => {
    if (!d) return null;
    if (d.status === 'due' && !d.giver && d.date >= now.date) {
      return <button className="cover" disabled={action.busy} onClick={() => take(d)} aria-label={`Cover ${d.name}, ${weekday(d.date)} ${clock(d.time)}`}>Cover</button>;
    }
    const id = d.status === 'due' ? d.giver : d.by;
    const missed = d.status === 'due' && lateBy(d, now) >= family.missedAfter;
    return (
      <Link to={dosePath(d)} className={`who${missed ? ' missed' : ''}`} style={missed ? undefined : { background: PEOPLE[person(id)?.face]?.bg }}>
        {d.status === 'given' && <Icon name="check" size={16} />}{missed ? 'Missed' : d.status === 'skipped' ? 'Skipped' : nameOf(id)}
      </Link>
    );
  };

  return (
    <>
      <header className="top">
        <div className="grow"><h1>{data.from === now.date ? 'This week' : data.from > now.date ? 'Upcoming' : 'Past'}</h1><p>{longDate(days[0])} to {longDate(days[6])}. Everyone can see whose turn it is.</p></div>
        <div className="actions">
          <button className="round line" aria-label="Previous week" onClick={() => setFrom(addDays(data.from, -7))}><Icon name="back" /></button>
          <button className="round line" aria-label="Next week" onClick={() => setFrom(addDays(data.from, 7))}><Icon name="next" /></button>
        </div>
      </header>
      <Problem>{action.error || error}</Problem>
      {rows.size ? (
        <div className="table-box"><table className="week">
          <thead><tr><th scope="col">Medicine</th>{days.map((d) => <th scope="col" key={d} className={d === now.date ? 'now' : ''}>{d === now.date ? 'Today' : shortDay(d)}</th>)}</tr></thead>
          <tbody>{[...rows].map(([key, row]) => (
            <tr key={key}><th scope="row"><span className="for"><span className="for-who"><Face who={taker(row).face} size={44} /><small>{taker(row).name}</small></span><span className="for-med">{row.name}<small>{clock(row.time)}</small>{foodLabel[row.food] && <small>{foodLabel[row.food]}</small>}</span></span></th>{days.map((d) => <td key={d} className={d === now.date ? 'now' : ''}>{cell(row.cells[d])}</td>)}</tr>
          ))}</tbody>
        </table></div>
      ) : (
        <Empty icon="week" title={data.from === now.date ? 'No doses this week' : 'No doses'} text={`Nothing ${data.from < now.date ? 'was' : 'is'} planned from ${longDate(days[0])} to ${longDate(days[6])}.`}>
          <Link className="btn" to="/medicines/new"><Icon name="plus" />Add a medicine</Link>
        </Empty>
      )}
      {gap && (
        <section className="gap"><Face who={taker(gap).face} size={56} />
          <div className="grow"><strong>Nobody is down for {weekday(gap.date)} at {clock(gap.time)}</strong><span>{taker(gap).name} needs {gap.name} on {longDate(gap.date)}.</span></div>
          <button className="btn" disabled={action.busy} onClick={() => take(gap)}>I'll do it</button>
          <Link className="btn ghost" to={dosePath(gap)}>Pick someone</Link>
        </section>
      )}
    </>
  );
}
