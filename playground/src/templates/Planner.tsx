import { useRef, useState } from 'react';
import { Button, Calendar, Input } from '@k2x/evoker';
import { Studio } from './Studio.js';

const bookings = [
  { id: 1, date: '2026-12-18', time: '09:30', title: 'Line check' },
  { id: 2, date: '2026-12-18', time: '16:00', title: 'Guest interview' },
  { id: 3, date: '2026-12-19', time: '11:00', title: 'Vinyl session' },
];

export default function Planner() {
  const [sessions, setSessions] = useState(bookings);
  const [date, setDate] = useState('2026-12-18');
  const [editing, setEditing] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('12:00');
  const [notice, setNotice] = useState('');
  const input = useRef<HTMLElement>(null);
  const nextId = useRef(4);
  const agenda = sessions.filter(item => item.date === date).sort((a, b) => a.time.localeCompare(b.time));
  const heading = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'));

  function reset(message: string) {
    setEditing(null);
    setTitle('');
    setTime('12:00');
    setNotice(message);
  }
  return <Studio title="Session planner">
    <div className="studio-planner">
      <Calendar value={date} onValueChange={next => {
        if (next !== date) { setDate(next); reset(''); }
      }} />
      <section aria-label="Agenda">
        <h2 aria-live="polite">{heading}</h2>
        {agenda.length === 0 && <p>No sessions booked.</p>}
        <ol>{agenda.map(item => <li key={item.id}>
          <time dateTime={item.date + 'T' + item.time}>{item.time}</time>
          <strong>{item.title}</strong>
          <Button variant="outline" size="sm" aria-label={'Edit ' + item.title} onClick={() => {
            setEditing(item.id); setTitle(item.title); setTime(item.time); setNotice(''); input.current?.focus();
          }}>Edit</Button>
        </li>)}</ol>
        <form onSubmit={event => {
          event.preventDefault();
          if (!title.trim()) { setNotice('Enter a session name.'); input.current?.focus(); return; }
          if (agenda.some(item => item.time === time && item.id !== editing)) {
            setNotice('That start time is already booked.'); return;
          }
          const session = { id: editing ?? nextId.current++, date, time, title: title.trim() };
          setSessions(editing === null ? [...sessions, session] : sessions.map(item => item.id === editing ? session : item));
          reset(editing === null ? 'Session added.' : 'Session updated.');
          input.current?.focus();
        }}>
          <label>Session name<Input ref={input} value={title} required maxLength={80} onChange={event => setTitle(event.target.value)} /></label>
          <label>Start time<Input type="time" value={time} required onChange={event => setTime(event.target.value)} /></label>
          <div className="studio-line">
            <Button type="submit">{editing === null ? 'Add session' : 'Save changes'}</Button>
            {editing !== null && <>
              <Button variant="outline" onClick={() => { reset(''); input.current?.focus(); }}>Cancel</Button>
              <Button variant="ghost" onClick={() => {
                setSessions(sessions.filter(item => item.id !== editing)); reset('Session removed.'); input.current?.focus();
              }}>Delete</Button>
            </>}
          </div>
          <output>{notice}</output>
        </form>
      </section>
    </div>
  </Studio>;
}
