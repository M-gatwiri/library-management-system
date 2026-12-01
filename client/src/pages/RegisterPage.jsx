import React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { apiFetch, storeAuthToken } from '../services/api.js';

function redirectPath(state) {
  const target = typeof state?.from === 'string' ? state.from : state?.from?.pathname;
  if (!target || !target.startsWith('/') || target.startsWith('//')) return '/';
  return typeof state?.from === 'string' ? target : `${target}${state.from.search || ''}${state.from.hash || ''}`;
}

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const timer = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => () => clearTimeout(timer.current), []);
  function change(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }

  async function submit(event) {
    event.preventDefault();
    setError(''); setSuccess('');
    if (!form.name.trim() || !form.email.trim() || !form.password) { setError('Complete all fields to create your account.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { setError('Enter a valid email address.'); return; }
    const passwordBytes = new TextEncoder().encode(form.password).length;
    if (passwordBytes < 8 || passwordBytes > 72) { setError('Password must be between 8 and 72 bytes.'); return; }
    setLoading(true);
    try {
      const result = await apiFetch('/auth/register', { method: 'POST', body: { name: form.name.trim(), email: form.email.trim(), password: form.password } });
      if (result?.accessToken) {
        storeAuthToken(result.accessToken);
        setSuccess('Your account is ready. Signing you in…');
        timer.current = setTimeout(() => navigate(redirectPath(location.state), { replace: true }), 700);
      } else {
        setSuccess('Your account was created. Sign in to continue.');
        timer.current = setTimeout(() => navigate('/login', { replace: true, state: { notice: 'Your account was created. Sign in to continue.' } }), 900);
      }
    } catch (requestError) {
      setError(requestError.message || 'We could not create your account. Please try again.');
    } finally { setLoading(false); }
  }

  return <div className="site-shell form-shell"><Navbar /><main className="form-page"><section className="form-panel"><p className="eyebrow">MAKE YOURSELF AT HOME</p><h1>Join the library<span className="brand-period">.</span></h1><p className="form-intro">Create an account to reserve your own little corner.</p><form onSubmit={submit} noValidate>
    <div className="form-field"><label htmlFor="register-name">Name</label><input id="register-name" name="name" type="text" autoComplete="name" maxLength={100} value={form.name} onChange={change} required /></div>
    <div className="form-field"><label htmlFor="register-email">Email</label><input id="register-email" name="email" type="email" autoComplete="email" maxLength={254} value={form.email} onChange={change} required /></div>
    <div className="form-field"><label htmlFor="register-password">Password</label><input id="register-password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={change} required aria-describedby="password-hint" /><small id="password-hint">Use 8–72 bytes.</small></div>
    {error && <p className="form-error" role="alert">{error}</p>}{success && <p className="form-success" role="status">{success}</p>}
    <button className="button button-dark form-submit" type="submit" disabled={loading || Boolean(success)}>{loading ? 'Creating account…' : 'Create account'}{loading && <span className="spinner spinner-small" aria-hidden="true" />}</button>
  </form><p className="form-switch">Already have an account? <Link to="/login" state={location.state}>Sign in</Link></p></section><aside className="form-aside"><span className="aside-quote">Every book is an invitation.</span><span className="aside-byline">Find a story that feels like yours.</span></aside></main><footer className="site-footer"><span>Made for curious minds.</span><span>THE LIBRARY CATALOG · 2026</span></footer></div>;
}
