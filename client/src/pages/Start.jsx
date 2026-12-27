import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '../App.jsx';
import { Face, Logo } from '../Art.jsx';
import { api } from '../api.js';
import { Chips, FacePicker, Field, Problem, useAction } from '../parts.jsx';

const Crowd = () => (
  <div className="crowd" aria-hidden="true"><Face who="omar" size={112} /><Face who="lina" size={112} /><Face who="rose" size={170} /><Face who="sara" size={112} />
    <Face who="dog" size={84} /><Face who="cat" size={76} /><Face who="parrot" size={68} /><Face who="rabbit" size={64} /></div>
);

export const Welcome = () => (
  <main className="start"><Crowd />
    <div className="start-body">
      <h1>Look after their medicine together</h1>
      <p className="lead">See what's due, who gave it, and whose turn is next.</p>
      <Link className="btn" to="/register">Create an account</Link>
      <Link className="btn ghost" to="/login">Sign in</Link>
    </div>
  </main>
);

export function Account({ isNew = false }) {
  const { setSession } = useSession();
  const { busy, error, run } = useAction();
  const submit = (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => setSession(await api(isNew ? '/auth/register' : '/auth/login', { method: 'POST', body })));
  };
  return (
    <main className="start"><Crowd />
      <form className="start-body card" onSubmit={submit}>
        <h1>{isNew ? 'Create your account' : 'Welcome back'}</h1>
        {isNew && <Field label="Your name" id="name" name="name" autoComplete="given-name" maxLength={40} required />}
        <Field label="Email" id="email" name="email" type="email" autoComplete="email" required />
        <Field label={isNew ? 'Password (at least 8 characters)' : 'Password'} id="password" name="password" type="password" minLength={isNew ? 8 : undefined} autoComplete={isNew ? 'new-password' : 'current-password'} required />
        <Problem>{error}</Problem>
        <button className="btn" disabled={busy}>{isNew ? 'Create account' : 'Sign in'}</button>
        <Link className="link" to={isNew ? '/login' : '/register'}>{isNew ? 'I already have an account' : 'Create an account instead'}</Link>
      </form>
    </main>
  );
}

export function Setup() {
  const { session, setSession } = useSession();
  const { busy, error, run } = useAction();
  const [mode, setMode] = useState('new');
  const [face, setFace] = useState('sara');
  const [patientFace, setPatientFace] = useState('rose');
  const submit = (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const body = { ...form, face, patientFace, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone };
    run(async () => setSession(await api(mode === 'new' ? '/family' : '/family/join', { method: 'POST', body })));
  };
  const signOut = () => run(async () => { await api('/auth/logout', { method: 'POST' }); setSession(null); });
  return (
    <main className="start"><Logo />
      <form className="start-body card" onSubmit={submit}>
        <h1>Hello, {session.user.name}</h1>
        <Chips label="Start or join" value={mode} onChange={setMode} options={[['new', 'Start a family'], ['join', 'I have a code']]} />
        {mode === 'new' ? (
          <>
            <Field label="Who are you caring for?" id="patientName" name="patientName" placeholder="Their name" maxLength={40} required />
            <FacePicker label="Their picture" value={patientFace} onChange={setPatientFace} />
          </>
        ) : <Field label="Invite code" id="code" name="code" autoComplete="off" autoCapitalize="characters" maxLength={20} required />}
        <Field label="You are their" id="relation" name="relation" placeholder="Daughter, son, neighbour" maxLength={30} />
        <FacePicker label="Your picture" value={face} onChange={setFace} />
        <Problem>{error}</Problem>
        <button className="btn" disabled={busy}>{mode === 'new' ? 'Start the family' : 'Join the family'}</button>
        <button type="button" className="link" onClick={signOut}>Sign out</button>
      </form>
    </main>
  );
}
