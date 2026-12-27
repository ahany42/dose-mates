import { useState } from 'react';
import { useSession } from '../App.jsx';
import { api, useApi } from '../api.js';
import { Face, PEOPLE } from '../Art.jsx';
import { clock, list } from '../format.js';
import { DoseRow, Empty, Problem, useAction, useFamily } from '../parts.jsx';

export default function Family() {
  const { setSession } = useSession();
  const { family, user } = useFamily();
  const meds = useApi('/medicines');
  const today = useApi('/schedule');
  const { busy, error, run } = useAction();
  const [copied, setCopied] = useState(false);
  const patch = (body) => run(async () => setSession(await api('/family', { method: 'PATCH', body })));
  const copy = () => run(async () => {
    try { await navigator.clipboard.writeText(family.inviteCode); } catch { throw new Error("Couldn't copy. Select the code instead."); }
    setCopied(true);
  });
  const remove = (m) => {
    if (!window.confirm(`Remove ${m.name}? They won't see ${family.patientName}'s medicines any more, and the invite code will change.`)) return;
    run(async () => {
      setSession(await api(`/family/members/${m.id}`, { method: 'DELETE' }));
      setCopied(false);
      await Promise.all([meds.reload(), today.reload()]);
    });
  };

  const jobs = (id) => (meds.data ?? []).filter((m) => m.times.some((t) => t.giver === id));
  const hours = (id) => [...new Set(jobs(id).flatMap((m) => m.times.filter((t) => t.giver === id).map((t) => t.time)))].sort();
  const done = (today.data?.items ?? []).filter((d) => d.status !== 'due' && d.at).sort((a, b) => b.at.localeCompare(a.at));

  return (
    <>
      <header className="top"><div className="grow"><h1>{family.patientName}'s family</h1><p>{family.members.length === 1 ? 'Only you so far.' : `${family.members.length} of you share this.`}</p></div></header>
      <Problem>{error || meds.error}</Problem>
      <section className="gap"><div className="grow"><h2>Family code</h2><strong className="code">{family.inviteCode}</strong><p>To join, a relative creates an account, picks "I have a code" and types this in. Anyone with the code can join, so only send it to family.</p></div>
        <button className="btn" disabled={busy} onClick={copy}>{copied ? 'Copied' : 'Copy code'}</button></section>
      <ul className="people">{family.members.map((m) => (
        <li key={m.id} style={{ background: PEOPLE[m.face]?.bg }}><Face who={m.face} size={88} />
          <div className="grow"><h2>{m.name}{m.id === user.id && ' (you)'}</h2><span>{m.relation}</span>
          <strong>{hours(m.id).length ? list(hours(m.id).map(clock)) : 'No regular doses'}</strong><span>{list(jobs(m.id).map((j) => j.name))}</span></div>
          {family.owner === user.id && m.id !== user.id && <button className="link" disabled={busy} onClick={() => remove(m)} aria-label={`Remove ${m.name}`}>Remove</button>}</li>
      ))}</ul>
      <section><h2>Today in the family</h2>{done.length ? <ul className="rows">{done.map((d) => <DoseRow key={`${d.medicine}${d.time}`} dose={d} />)}</ul> : <Empty icon="check" title="Nothing marked yet today" text="When someone gives or skips a dose, it shows here with their name and the time." />}</section>
      <section className="card"><h2>If a dose is missed</h2>
          <div className="field"><label htmlFor="missed">Tell everyone after</label>
            <select id="missed" value={family.missedAfter} disabled={busy} onChange={(e) => patch({ missedAfter: Number(e.target.value) })}>
              {[15, 30, 60, 120].map((n) => <option key={n} value={n}>{n < 60 ? `${n} minutes` : n === 60 ? '1 hour' : '2 hours'}</option>)}</select></div>
          <p>Reminders reach people who have DoseMates open.</p></section>
    </>
  );
}
