import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '../App.jsx';
import { api, useApi } from '../api.js';
import { Face, Icon, PEOPLE } from '../Art.jsx';
import { PETS } from '../Pets.jsx';
import { clock, list } from '../format.js';
import { DoseRow, Empty, Field, Problem, SpeciesPicker, useAction, useFamily } from '../parts.jsx';

export default function Family() {
  const { setSession } = useSession();
  const { family, user, pets, patient } = useFamily();
  const meds = useApi('/medicines');
  const today = useApi('/schedule');
  const { busy, error, run } = useAction();
  const [copied, setCopied] = useState(false);
  const [adding, setAdding] = useState(false);
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState('dog');
  const patch = (body) => run(async () => setSession(await api('/family', { method: 'PATCH', body })));
  const copy = () => run(async () => {
    try { await navigator.clipboard.writeText(family.inviteCode); } catch { throw new Error("Couldn't copy. Select the code instead."); }
    setCopied(true);
  });
  const remove = (m) => {
    if (!window.confirm(`Remove ${m.name}? They won't see the family's medicines any more, their own medicines come off the schedule, and the invite code will change.`)) return;
    run(async () => {
      setSession(await api(`/family/members/${m.id}`, { method: 'DELETE' }));
      setCopied(false);
      await Promise.all([meds.reload(), today.reload()]);
    });
  };

  const addPet = (event) => {
    event.preventDefault();
    run(async () => {
      setSession(await api('/family/pets', { method: 'POST', body: { name: petName, species } }));
      setAdding(false);
      setPetName('');
    });
  };
  const removePet = (p) => {
    if (!window.confirm(`Remove ${p.name}? Their medicines come off the schedule. Doses already given stay on record.`)) return;
    run(async () => {
      setSession(await api(`/family/pets/${p.id}`, { method: 'DELETE' }));
      await Promise.all([meds.reload(), today.reload()]);
    });
  };
  const petMeds = (id) => (meds.data ?? []).filter((m) => m.pet === id).map((m) => m.name);

  const memberMeds = (id) => (meds.data ?? []).filter((m) => !m.pet && (m.member ?? patient?.id) === id).map((m) => m.name);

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
          <strong>{memberMeds(m.id).length ? `Takes ${list(memberMeds(m.id))}` : 'No medicines'}</strong>
          <span>{hours(m.id).length ? `Gives ${list([...new Set(jobs(m.id).map((j) => j.name))])} at ${list(hours(m.id).map(clock))}` : 'No doses to give'}</span></div>
          <div className="pet-links"><Link className="link" to={`/medicines/new?member=${m.id}`} aria-label={`Add a medicine for ${m.name}`}>Add medicine</Link>
          {family.owner === user.id && m.id !== user.id && <button className="link" disabled={busy} onClick={() => remove(m)} aria-label={`Remove ${m.name}`}>Remove</button>}</div></li>
      ))}</ul>
      <section className="pets"><h2>Pets</h2>
        {pets.length > 0 && <ul className="people">{pets.map((p) => (
          <li key={p.id} style={{ background: PETS[p.species]?.bg }}><Face who={p.species} size={88} />
            <div className="grow"><h2>{p.name}</h2><span>{PETS[p.species]?.label}</span><strong>{petMeds(p.id).length ? list(petMeds(p.id)) : 'No medicines'}</strong></div>
            <div className="pet-links"><Link className="link" to={`/medicines/new?pet=${p.id}`} aria-label={`Add a medicine for ${p.name}`}>Add medicine</Link>
              <button className="link" disabled={busy} onClick={() => removePet(p)} aria-label={`Remove ${p.name}`}>Remove</button></div></li>
        ))}</ul>}
        {!pets.length && !adding && <Empty icon="paw" title="No pets yet" text="Add an animal to keep track of its medicines too. Pets don't need an account."><button className="btn" onClick={() => setAdding(true)}><Icon name="plus" />Add a pet</button></Empty>}
        {pets.length > 0 && !adding && <button className="btn start-link" onClick={() => setAdding(true)}><Icon name="plus" />Add a pet</button>}
        {adding && (
          <form className="card" onSubmit={addPet}>
            <div className="me"><Face who={species} size={88} /><div><h2>Add a pet</h2><p>{PETS[species].label}</p></div></div>
            <Field label="Pet's name" id="pet-name" value={petName} onChange={(e) => setPetName(e.target.value)} maxLength={40} required />
            <SpeciesPicker value={species} onChange={setSpecies} />
            <Problem>{error}</Problem>
            <div className="actions"><button className="btn" disabled={busy}>Save pet</button><button type="button" className="btn ghost" onClick={() => setAdding(false)}>Cancel</button></div>
          </form>
        )}
      </section>
      <section><h2>Today in the family</h2>{done.length ? <ul className="rows">{done.map((d) => <DoseRow key={`${d.medicine}${d.time}`} dose={d} />)}</ul> : <Empty icon="check" title="Nothing marked yet today" text="When someone gives or skips a dose, it shows here with their name and the time." />}</section>
      <section className="card"><h2>If a dose is missed</h2>
          <div className="field"><label htmlFor="missed">Tell everyone after</label>
            <select id="missed" value={family.missedAfter} disabled={busy} onChange={(e) => patch({ missedAfter: Number(e.target.value) })}>
              {[15, 30, 60, 120].map((n) => <option key={n} value={n}>{n < 60 ? `${n} minutes` : n === 60 ? '1 hour' : '2 hours'}</option>)}</select></div>
          <p>Everyone who has notifications on gets it, even when Dose Mates is closed.</p></section>
    </>
  );
}
