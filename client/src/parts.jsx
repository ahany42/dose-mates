import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Face, Icon, PEOPLE } from './Art.jsx';
import { PETS, PET_GROUPS } from './Pets.jsx';
import { useSession } from './App.jsx';
import { api } from './api.js';
import { isApple } from './device.js';
import { clock, clockAt, dosePath, patientOf, takerId, takerOf } from './format.js';

export function useFamily() {
  const { session } = useSession();
  const { family, user } = session;
  const person = (id) => family.members.find((m) => m.id === id);
  const nameOf = (id) => (id === user.id ? 'You' : person(id)?.name ?? 'Someone');
  const turnOf = (id) => {
    if (!id) return 'nobody yet';
    return id === user.id ? 'your turn' : `${nameOf(id)}'s turn`;
  };
  const pets = family.pets.filter((p) => !p.archived);
  const taker = (item) => takerOf(family, item);
  const isMine = (item) => takerId(family, item) === user.id;
  const patient = patientOf(family);
  // Whether medicines can be for more than one person or pet, so each needs a name next to it.
  const several = pets.length > 0 || family.members.length > 1 || !patient;
  return { family, user, pets, person, nameOf, turnOf, taker, isMine, patient, several };
}

// Runs one request at a time and keeps its error for the page to show.
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const run = async (work) => {
    if (busy) return false;
    setBusy(true);
    setError(null);
    try { await work(); return true; } catch (e) { setError(e.message); return false; } finally { setBusy(false); }
  };
  return { busy, error, run };
}

const slot = ({ medicine, date, time }) => ({ medicine, date, time });
export const mark = (dose, status) => api('/doses', { method: 'POST', body: { ...slot(dose), status } });
export const undo = (dose) => api('/doses/undo', { method: 'POST', body: slot(dose) });
export const cover = (dose, user) => api('/covers', { method: 'PUT', body: { ...slot(dose), user } });

export const Empty = ({ icon, title, text, children }) => (
  <div className="empty"><span className="empty-icon"><Icon name={icon} size={34} /></span><strong>{title}</strong><p>{text}</p>{children}</div>
);

export const Problem = ({ children }) => (children ? <p className="problem" role="alert">{children}</p> : null);

// Shown until notifications are on. Once blocked, only the browser's own settings can allow them again.
export function EnableNotifications({ className, permission, failed, ask }) {
  if ((permission === 'granted' && !failed) || (permission === 'unsupported' && !isApple())) return null;
  let text = "You'll get one when a dose is due or missed, even when Dose Mates is closed.";
  if (failed) text = "They couldn't be turned on. Check your connection and that this browser allows push messages, then try again.";
  if (permission === 'denied') text = "They're blocked for Dose Mates. Open this site's or app's settings, set Notifications to Allow, then come back here.";
  if (permission === 'unsupported') text = 'On an iPhone or iPad, add Dose Mates to your home screen with Download now. Then open it from there to turn them on.';
  return (
    <section className={className} aria-label="Notifications">
      <div className="grow"><strong>{permission === 'denied' || failed ? 'Notifications are off' : 'Enable notifications'}</strong><span>{text}</span></div>
      {(permission === 'default' || failed) && <button className="btn small" onClick={ask}><Icon name="bell" size={20} />{failed ? 'Try again' : 'Enable notifications'}</button>}
    </section>
  );
}

export const Capsules = ({ done, total }) => (
  total > 0 && total <= 14 && <div className="capsules" aria-hidden="true">{Array.from({ length: total }, (_, i) => <span key={i} className={i < done ? 'full' : ''} />)}</div>
);

export function DoseRow({ dose, day = '' }) {
  const { family, person, nameOf, turnOf, taker, several } = useFamily();
  const done = dose.status !== 'due';
  const who = person(done ? dose.by : dose.giver);
  return (
    <li>
      <Link className="row" to={dosePath(dose)}>
        {who ? <Face who={who.face} /> : <span className="nobody" aria-hidden="true">?</span>}
        <span className="grow"><strong>{dose.name}{(several || dose.pet) && ` for ${taker(dose).name}`}</strong>
          <small>{done ? `${dose.status === 'skipped' ? 'Skipped by ' : ''}${dose.status === 'skipped' && nameOf(dose.by) === 'You' ? 'you' : nameOf(dose.by)}${dose.at ? `, ${clockAt(dose.at, family.timezone)}` : ''}` : `${day}${clock(dose.time)}, ${turnOf(dose.giver)}`}</small>
        </span>
        {dose.status === 'given' && <span className="tick" role="img" aria-label="Given"><Icon name="check" size={18} /></span>}
      </Link>
    </li>
  );
}

export function Chips({ label, options, value, onChange, many = false }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(([id, text, spoken]) => {
        const on = many ? value.includes(id) : value === id;
        const pick = () => onChange(many ? (on ? value.filter((v) => v !== id) : [...value, id]) : id);
        return <button type="button" key={id} aria-label={spoken} aria-pressed={on} onClick={pick}>{text}</button>;
      })}
    </div>
  );
}

export const FacePicker = ({ label, value, onChange }) => (
  <fieldset className="faces"><legend>{label}</legend>
    {Object.entries(PEOPLE).map(([id, p]) => (
      <button type="button" key={id} aria-pressed={value === id} aria-label={p.label} onClick={() => onChange(id)}><Face who={id} size={48} /></button>
    ))}
  </fieldset>
);

export function Modal({ title, className = '', onClose, children, ...rest }) {
  const dialog = useRef(null);
  const heading = useRef(null);
  useEffect(() => {
    const box = dialog.current;
    box.showModal();
    heading.current.focus({ preventScroll: true });
    return () => box.close();
  }, []);
  return (
    <dialog className={`modal ${className}`} ref={dialog} onClose={() => !dialog.current?.open && onClose()} aria-labelledby="modal-title" {...rest}>
      <h2 id="modal-title" ref={heading} tabIndex={-1}>{title}</h2>
      {children}
    </dialog>
  );
}

// Asks before doing something. It stays open, showing the error, if that fails.
export function Confirm({ title, text, action, doing, danger = false, onConfirm, onClose }) {
  const { busy, error, run } = useAction();
  return (
    <Modal className="confirm" role="alertdialog" aria-describedby="confirm-text" title={title} onClose={onClose}>
      <p id="confirm-text">{text}</p>
      <Problem>{error}</Problem>
      <div className="halves">
        <button type="button" className="btn ghost" onClick={(e) => e.currentTarget.closest('dialog').close()}>Cancel</button>
        <button type="button" className={`btn ${danger ? 'danger' : ''}`} disabled={busy} onClick={() => run(onConfirm)}>{busy ? doing : action}</button>
      </div>
    </Modal>
  );
}

export function SignOut({ onClose }) {
  const { setSession } = useSession();
  const signOut = async () => { await api('/auth/logout', { method: 'POST' }); setSession(null); };
  return <Confirm title="Sign out?" text="You won't get reminders on this device until you sign in again." action="Sign out" doing="Signing out…" onConfirm={signOut} onClose={onClose} />;
}

export const SpeciesPicker = ({ value, onChange }) => Object.entries(PET_GROUPS).map(([group, ids]) => (
  <fieldset className="faces" key={group}><legend>{group}</legend>
    {ids.map((id) => (
      <button type="button" key={id} aria-pressed={value === id} aria-label={PETS[id].label} title={PETS[id].label} onClick={() => onChange(id)}><Face who={id} size={56} /></button>
    ))}
  </fieldset>
));

export const Field = ({ label, id, ...input }) => (
  <div className="field"><label htmlFor={id}>{label}</label><input id={id} {...input} /></div>
);
