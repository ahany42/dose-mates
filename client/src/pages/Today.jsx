import { Link, useOutletContext } from 'react-router-dom';
import { useApi } from '../api.js';
import { Face, HeroArt, Icon } from '../Art.jsx';
import { amountText, clock, dosePath, foodText, lateBy, longDate, weekday } from '../format.js';
import { Capsules, DoseRow, Empty, EnableNotifications, Problem, mark, useAction, useFamily } from '../parts.jsx';

const MATES = 5; // Faces shown in the banner before the rest become a number.

export default function Today() {
  const { family, user, person, turnOf, taker, isMine, several } = useFamily();
  const { data, error, reload } = useApi('/schedule?days=2');
  const reminders = useOutletContext();
  const action = useAction();
  if (!data) return <Problem>{error}</Problem>;

  const { now } = data;
  const today = data.items.filter((d) => d.date === now.date);
  const done = today.filter((d) => d.status !== 'due');
  const due = today.filter((d) => d.status === 'due');
  const [next, ...later] = due;
  const given = done.filter((d) => d.status === 'given').length;
  const tomorrow = data.items.filter((d) => d.date !== now.date).slice(0, Math.max(0, 4 - later.length));
  // Everyone else who gives or gave a dose today. Your own picture is already in the menu.
  const helpers = [...new Set(today.map((d) => (d.status === 'due' ? d.giver : d.by)))].map(person).filter((m) => m && m.id !== user.id);
  const late = next ? lateBy(next, now) : 0;
  const give = () => action.run(async () => { try { await mark(next, 'given'); } finally { await reload(); } });

  const whose = next && (isMine(next) ? 'your' : `${taker(next).name}'s`);
  let when = '';
  if (next) when = late >= family.missedAfter ? `Was due at ${clock(next.time)}, ${turnOf(next.giver)}` : `${clock(next.time)}, ${turnOf(next.giver)}`;

  return (
    <>
      <header className="top">
        <div className="grow"><h1>{several ? weekday(now.date) : `${family.patientName}'s ${weekday(now.date)}`}</h1>
          <p>{longDate(now.date)}. {today.length ? `${given} of ${today.length} doses given.` : 'No doses today.'}</p></div>
        <Capsules done={done.length} total={today.length} />
        {helpers.length > 0 && <ul className="helpers" aria-label="Also giving medicine today">{helpers.map((m) => (
          <li key={m.id}><Face who={m.face} size={56} /><small>{m.name}</small></li>
        ))}</ul>}
      </header>
      <Problem>{action.error || error}</Problem>
      <EnableNotifications className="gap" {...reminders} />
      <section className="hero">
        <div className="hero-text">
          {next ? (
            <>
              <strong>{when}</strong>
              <h2>{late < -60 ? `Next is ${whose} ${next.name}` : `Time for ${whose} ${next.name}`}</h2>
              <p>{[amountText(next) && `${amountText(next)}.`, foodText[next.food]].filter(Boolean).join(' ')}</p>
              <div className="actions">
                {late < -60
                  ? <Link className="btn ghost" to={dosePath(next)}>See this dose</Link>
                  : <><button className="btn" onClick={give} disabled={action.busy}><Icon name="check" />{isMine(next) ? 'I took this' : 'I gave this'}</button><Link className="btn ghost" to={dosePath(next)}>More options</Link></>}
              </div>
            </>
          ) : (
            <>
              <h2>{today.length ? 'Done for today' : 'Nothing is due today'}</h2>
              <p>{today.length ? 'Every dose has been marked.' : 'Medicines you add show up here on the days they are due.'}</p>
              {!data.items.length && <div className="actions"><Link className="btn" to="/medicines/new"><Icon name="plus" />Add a medicine</Link></div>}
            </>
          )}
          <ul className="mates" aria-label="Everyone in the family">
            {family.members.slice(0, MATES).map((m) => <li key={m.id} title={m.name}><Face who={m.face} size={44} /><small>{m.name}</small></li>)}
            {family.members.length > MATES && <li><span className="more">+{family.members.length - MATES}</span><small>more</small></li>}
          </ul>
        </div>
        <HeroArt who={next ? taker(next).face : family.patientFace} />
      </section>
      {data.items.length > 0 && (
        <>
          <section><h2>Done today</h2>{done.length
            ? <ul className="rows">{[...done].reverse().map((d) => <DoseRow key={dosePath(d)} dose={d} />)}</ul>
            : <Empty icon="check" title="Nothing marked yet" text="Doses move here once someone gives or skips them." />}</section>
          <section><h2>Coming up</h2>{later.length + tomorrow.length ? (
            <ul className="rows">
              {later.map((d) => <DoseRow key={dosePath(d)} dose={d} />)}
              {tomorrow.map((d) => <DoseRow key={dosePath(d)} dose={d} day="Tomorrow, " />)}
            </ul>
          ) : <Empty icon="today" title="Nothing else coming up" text="No more doses are planned for today or tomorrow." />}</section>
        </>
      )}
    </>
  );
}
