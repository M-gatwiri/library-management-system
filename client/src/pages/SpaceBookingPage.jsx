import React from 'react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { apiFetch, hasUsableAuthToken, readAuthToken, removeAuthToken } from '../services/api.js';

function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export default function SpaceBookingPage() {
  const [form, setForm] = useState({ spaceId: '', date: '', startTime: '', endTime: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [spaces, setSpaces] = useState([]);
  const [spacesLoading, setSpacesLoading] = useState(true);
  const [spacesError, setSpacesError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    apiFetch('/spaces', { signal: controller.signal })
      .then((result) => {
        if (!Array.isArray(result)) throw new Error('The spaces response had an unexpected format.');
        setSpaces(result);
      })
      .catch((error) => { if (error.name !== 'AbortError') setSpacesError(error.message); })
      .finally(() => { if (!controller.signal.aborted) setSpacesLoading(false); });
    return () => controller.abort();
  }, []);

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setErrors((current) => ({ ...current, [event.target.name]: '' }));
    setMessage('');
    setSuccess('');
  }

  async function submit(event) {
    event.preventDefault();
    const next = {};
    if (!form.spaceId) next.spaceId = spaces.length ? 'Choose a space.' : 'No spaces are available to book.';
    if (!form.date) next.date = 'Choose a booking date.';
    else if (form.date < localToday()) next.date = 'Choose today or a future date.';
    if (!form.startTime) next.startTime = 'Choose a start time.';
    if (!form.endTime) next.endTime = 'Choose an end time.';
    else if (form.startTime && form.endTime <= form.startTime) next.endTime = 'End time must be later than start time.';
    setErrors(next);
    if (Object.keys(next).length) return;
    if (!hasUsableAuthToken()) {
      navigate('/login', { state: { from: `${location.pathname}${location.search}${location.hash}` } });
      return;
    }
    setSubmitting(true);
    setMessage(''); setSuccess('');
    try {
      const booking = await apiFetch('/bookings', {
        method: 'POST',
        body: { spaceId: Number(form.spaceId), date: form.date, startTime: form.startTime, endTime: form.endTime },
        token: readAuthToken(),
      });
      setSuccess(`Booking request ${booking.id} was submitted and is ${booking.status.toLowerCase()}.`);
    } catch (error) {
      if (error.status === 401) {
        removeAuthToken();
        navigate('/login', { state: { from: `${location.pathname}${location.search}${location.hash}`, notice: 'Please sign in again to book a space.' } });
      }
      setMessage(error.status === 409 ? 'That time slot is no longer available. Choose another time.' : error.message || 'The booking could not be submitted.');
    } finally { setSubmitting(false); }
  }

  return <div className="site-shell form-shell"><Navbar /><main className="booking-page"><section className="booking-intro"><p className="eyebrow">MAKE ROOM FOR A GOOD IDEA</p><h1>Book a space<span className="brand-period">.</span></h1><p>Choose a time to settle in, meet, or study.</p></section><form className="booking-form" onSubmit={submit} noValidate>
    <div className="form-field"><label htmlFor="booking-space">Space</label><select id="booking-space" name="spaceId" value={form.spaceId} onChange={change} disabled={spacesLoading || Boolean(spacesError) || !spaces.length} required><option value="">{spacesLoading ? 'Loading spaces…' : spacesError ? 'Spaces could not be loaded' : spaces.length ? 'Choose a space' : 'No spaces are available'}</option>{spaces.map((space) => <option key={space.id} value={space.id}>{space.name}{space.capacity ? ` · capacity ${space.capacity}` : ''}</option>)}</select>{spacesError && <span className="field-error" role="alert">{spacesError}</span>}{!spacesLoading && !spacesError && !spaces.length && <small>No spaces are listed yet. A librarian can create spaces through <code>POST /spaces</code>.</small>}{errors.spaceId && <span className="field-error" role="alert">{errors.spaceId}</span>}</div>
    <div className="form-field"><label htmlFor="booking-date">Date</label><input id="booking-date" name="date" type="date" min={localToday()} value={form.date} onChange={change} required />{errors.date && <span className="field-error" role="alert">{errors.date}</span>}</div>
    <div className="booking-time-row"><div className="form-field"><label htmlFor="booking-start">Start time</label><input id="booking-start" name="startTime" type="time" value={form.startTime} onChange={change} required />{errors.startTime && <span className="field-error" role="alert">{errors.startTime}</span>}</div><div className="form-field"><label htmlFor="booking-end">End time</label><input id="booking-end" name="endTime" type="time" value={form.endTime} onChange={change} required />{errors.endTime && <span className="field-error" role="alert">{errors.endTime}</span>}</div></div>
    {message && <p className="form-error booking-unavailable" role="alert">{message}</p>}{success && <p className="form-success" role="status">{success}</p>}<button className="button button-dark form-submit" type="submit" disabled={submitting || spacesLoading || Boolean(spacesError) || !spaces.length}>{submitting ? 'Submitting booking…' : 'Request booking'}</button>
  </form></main><footer className="site-footer"><span>Made for curious minds.</span><span>THE LIBRARY CATALOG · 2026</span></footer></div>;
}
