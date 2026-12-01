import React from 'react';
import { useState } from 'react';
import Navbar from '../components/Navbar.jsx';

function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export default function SpaceBookingPage() {
  const [form, setForm] = useState({ spaceId: '', date: '', startTime: '', endTime: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setErrors((current) => ({ ...current, [event.target.name]: '' }));
    setMessage('');
  }

  function submit(event) {
    event.preventDefault();
    const next = {};
    if (!form.spaceId) next.spaceId = 'No spaces can be selected because this backend has no spaces endpoint.';
    if (!form.date) next.date = 'Choose a booking date.';
    else if (form.date < localToday()) next.date = 'Choose today or a future date.';
    if (!form.startTime) next.startTime = 'Choose a start time.';
    if (!form.endTime) next.endTime = 'Choose an end time.';
    else if (form.startTime && form.endTime <= form.startTime) next.endTime = 'End time must be later than start time.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSubmitting(true);
    setMessage('The form is valid, but reservations cannot be submitted because the backend does not provide a booking endpoint.');
    setSubmitting(false);
  }

  return <div className="site-shell form-shell"><Navbar /><main className="booking-page"><section className="booking-intro"><p className="eyebrow">MAKE ROOM FOR A GOOD IDEA</p><h1>Book a space<span className="brand-period">.</span></h1><p>Choose a time to settle in, meet, or study.</p></section><form className="booking-form" onSubmit={submit} noValidate>
    <div className="form-field"><label htmlFor="booking-space">Space</label><select id="booking-space" name="spaceId" value={form.spaceId} onChange={change} disabled><option value="">Spaces are not available yet</option></select><small>Space listings are unavailable because the backend has no spaces API.</small>{errors.spaceId && <span className="field-error" role="alert">{errors.spaceId}</span>}</div>
    <div className="form-field"><label htmlFor="booking-date">Date</label><input id="booking-date" name="date" type="date" min={localToday()} value={form.date} onChange={change} required />{errors.date && <span className="field-error" role="alert">{errors.date}</span>}</div>
    <div className="booking-time-row"><div className="form-field"><label htmlFor="booking-start">Start time</label><input id="booking-start" name="startTime" type="time" value={form.startTime} onChange={change} required />{errors.startTime && <span className="field-error" role="alert">{errors.startTime}</span>}</div><div className="form-field"><label htmlFor="booking-end">End time</label><input id="booking-end" name="endTime" type="time" value={form.endTime} onChange={change} required />{errors.endTime && <span className="field-error" role="alert">{errors.endTime}</span>}</div></div>
    {message && <p className="form-error booking-unavailable" role="status">{message}</p>}<button className="button button-dark form-submit" type="submit" disabled={submitting}>{submitting ? 'Checking…' : 'Check availability'}</button>
  </form></main><footer className="site-footer"><span>Made for curious minds.</span><span>THE LIBRARY CATALOG · 2026</span></footer></div>;
}
