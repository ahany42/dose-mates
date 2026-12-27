import { Link } from 'react-router-dom';
import { useApi } from '../api.js';
import { Face, HeroArt, Icon } from '../Art.jsx';
import { amountText, clock, dosePath, foodText, lateBy, longDate, weekday } from '../format.js';
import { Capsules, DoseRow, Problem, mark, useAction, useFamily } from '../parts.jsx';

export default function Today() {
  const { family, turnOf } = useFamily();
  const { data, error, reload } = useApi('/schedule?days=2');
  const action = useAction();
  if (!data) return <Problem>{error}</Problem>;

  const { now } = data;
  const today = data.items.filter((d) => d.date === now.date);
  const done = today.filter((d) => d.status !== 'due');
  const due = today.filter((d) => d.status === 'due');
  const [next, ...later] = due;
  const given = done.filter((d) => d.status === 'given').length;
  const tomorrow = data.items.filter((d) => d.date !== now.date).slice(0, Math.max(0, 4 - later.length));
  const late = next ? lateBy(next, now) : 0;
  const give = () => action.run(async () => { try { await mark(next, 'given'); } finally { await reload(); } });

  let when = '';
  if (next) when = late >= family.missedAfter ? `Was due at ${clock(next.time)}, ${turnOf(next.giver)}` : `${clock(next.time)}, ${turnOf(next.giver)}`;

  return (
    <>
      <header className="top">
        <div className="grow"><h1>{family.patientName}'s {weekday(now.date)}</h1>
          <p>{longDate(now.date)}. {today.length ? `${given} of ${today.length} doses given.` : 'No doses today.'}</p></div>
        <Capsules done={done.length} total={today.length} />
        <span className="only-phone"><Face who={family.patientFace} size={84} /></span>
      </header>
      <Problem>{action.error || error}</Problem>
      <section className="hero">
        <div className="hero-text">
          {next ? (
            <>
              <strong>{when}</strong>
              <h2>{late < -60 ? `Next is ${family.patientName}'s ${next.name}` : `Time for ${family.patientName}'s ${next.name}`}</h2>
              <p>{[amountText(next) && `${amountText(next)}.`, foodText[next.food]].filter(Boolean).join(' ')}</p>
              <div className="actions">
                {late < -60
                  ? <Link className="btn ghost" to={dosePath(next)}>See this dose</Link>
                  : <><button className="btn" onClick={give} disabled={action.busy}><Icon name="check" />I gave this</button><Link className="btn ghost" to={dosePath(next)}>More options</Link></>}
              </div>
            </>
          ) : (
            <>
              <h2>{today.length ? `${family.patientName} is done for today` : 'Nothing is due today'}</h2>
              <p>{today.length ? 'Every dose has been marked.' : 'Medicines you add show up here on the days they are due.'}</p>
              {!data.items.length && <div className="actions"><Link className="btn" to="/medicines/new"><Icon name="plus" />Add a medicine</Link></div>}
            </>
          )}
        </div>
        <HeroArt who={family.patientFace} />
      </section>
      <div className="columns">
        {done.length > 0 && <section><h2>Done today</h2><ul className="rows">{[...done].reverse().map((d) => <DoseRow key={dosePath(d)} dose={d} />)}</ul></section>}
        {later.length + tomorrow.length > 0 && (
          <section><h2>Coming up</h2><ul className="rows">
            {later.map((d) => <DoseRow key={dosePath(d)} dose={d} />)}
            {tomorrow.map((d) => <DoseRow key={dosePath(d)} dose={d} day="Tomorrow, " />)}
          </ul></section>
        )}
      </div>
    </>
  );
}
