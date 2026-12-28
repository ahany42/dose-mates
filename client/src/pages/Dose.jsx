import { useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { api, peek, useApi } from '../api.js';
import { Face, HeroArt, Icon } from '../Art.jsx';
import { amountText, clock, clockAt, foodText, lateBy, longDate, sameDose, takerId } from '../format.js';
import { Empty, Problem, cover, mark, undo, useAction, useFamily } from '../parts.jsx';

export default function Dose() {
  const { medicine, date, time: digits } = useParams();
  const time = `${digits.slice(0, 2)}:${digits.slice(2)}`;
  const { family, user, person, nameOf, taker, isMine } = useFamily();
  const { permission } = useOutletContext();
  const { data, error, reload } = useApi(`/schedule?from=${date}`, peek((d) => d.items?.some((i) => sameDose(i, { medicine, date, time }))));
  const action = useAction();
  const [snoozed, setSnoozed] = useState(false);
  const back = <Link className="round" to="/" aria-label="Back to today"><Icon name="back" /></Link>;
  if (!data) return <div className="dose">{back}<Problem>{error}</Problem></div>;

  const dose = data.items.find((d) => sameDose(d, { medicine, date, time }));
  if (!dose) return <div className="dose">{back}<Empty icon="pill" title="This dose is no longer on the schedule" text="The medicine was changed or removed." /></div>;

  const act = (work) => action.run(async () => { try { await work(); } finally { await reload(); } });
  const { name, face } = taker(dose);
  const mine = isMine(dose);
  const whose = mine ? 'your' : `${name}'s`;
  const did = mine ? 'I took this' : 'I gave this';
  const remindLater = () => action.run(async () => { await api('/push/snooze', { method: 'POST', body: { medicine, date, time } }); setSnoozed(true); });
  const { now } = data;
  const isToday = date === now.date;
  const future = date > now.date;
  const late = lateBy(dose, now);
  const done = dose.status !== 'due';
  const who = nameOf(dose.by);
  const doer = person(dose.by);
  const day = isToday ? '' : ` on ${longDate(date)}`;

  return (
    <div className="dose">{back}
      <HeroArt who={face} />
      <h1>{late < -60 || done || !isToday ? `${mine ? 'Your' : whose} ${dose.name}` : `Time for ${whose} ${dose.name}`}</h1>
      <p className="lead">{[amountText(dose) && `${amountText(dose)}.`, foodText[dose.food]].filter(Boolean).join(' ')}{dose.total ? ` Dose ${dose.number} of ${dose.total}.` : ''}</p>
      <Problem>{action.error || error}</Problem>
      {done ? (
        <>
          <div className="note" role="status">{doer && <Face who={doer.face} size={44} />}
            <span><strong>{who} {dose.status === 'skipped' ? 'skipped' : dose.by === takerId(family, dose) ? 'took' : 'gave'} this at {clockAt(dose.at, family.timezone)}.</strong> The whole family can see it{dose.status === 'given' ? ', so nobody gives it twice' : ''}.</span></div>
          {dose.by === user.id && <button className="btn ghost" disabled={action.busy} onClick={() => act(() => undo(dose))}>Undo</button>}
        </>
      ) : (
        <>
          <div className="note"><Icon name="bell" />
            <span>Due at {clock(time)}{day}. {dose.giver ? `${dose.giver === user.id ? "It's your turn" : `It's ${nameOf(dose.giver)}'s turn`}.` : 'Nobody is down for it yet.'}</span></div>
          {!future && (
            <>
              <button className="btn" disabled={action.busy} onClick={() => act(() => mark(dose, 'given'))}><Icon name="check" />{late < -60 ? `${did} early` : did}</button>
              {isToday && late >= 0 && permission === 'granted' && (
                <button className="btn ghost" disabled={snoozed || action.busy} onClick={remindLater}>{snoozed ? "We'll remind you in 15 minutes" : 'Remind me in 15 minutes'}</button>
              )}
            </>
          )}
          <div className="field"><label htmlFor="giver">Who gives this dose</label>
            <select id="giver" value={dose.giver ?? ''} disabled={action.busy} onChange={(e) => { const next = e.target.value || null; act(() => cover(dose, next)); }}>
              <option value="">Nobody yet</option>
              {family.members.map((m) => <option key={m.id} value={m.id}>{nameOf(m.id)}</option>)}
            </select></div>
          {!future && <button className="link" disabled={action.busy} onClick={() => act(() => mark(dose, 'skipped'))}>Skip this dose</button>}
        </>
      )}
    </div>
  );
}
