import React from 'react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { apiFetch, storeAuthToken } from '../services/api.js';

function redirectPath(state) {
  const target = typeof state?.from === 'string' ? state.from : state?.from?.pathname;
  if (!target || !target.startsWith('/') || target.startsWith('//')) return '/';
  return typeof state?.from === 'string' ? target : `${target}${state.from.search || ''}${state.from.hash || ''}`;
}

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  function change(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) { setError('Enter your email and password.'); return; }
    setLoading(true);
    try {
      const result = await apiFetch('/auth/login', { method: 'POST', body: { email: form.email.trim(), password: form.password } });
      if (!result?.accessToken) throw new Error('The sign-in response did not include an access token.');
      storeAuthToken(result.accessToken);
      navigate(redirectPath(location.state), { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'We could not sign you in. Please try again.');
    } finally { setLoading(false); }
  }

  return <div className="site-shell form-shell"><Navbar /><main className="form-page"><section className="form-panel"><p className="eyebrow">WELCOME BACK</p><h1>Good to see you<span className="brand-period">.</span></h1><p className="form-intro">Sign in to continue to your library space.</p>{location.state?.notice && <p className="form-success" role="status">{location.state.notice}</p>}<form onSubmit={submit} noValidate>
    <div className="form-field"><label htmlFor="login-email">Email</label><input id="login-email" name="email" type="email" autoComplete="email" value={form.email} onChange={change} required /></div>
    <div className="form-field"><label htmlFor="login-password">Password</label><input id="login-password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={change} required /></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button button-dark form-submit" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}{loading && <span className="spinner spinner-small" aria-hidden="true" />}</button>
  </form><p className="form-switch">New to Stacks? <Link to="/register">Create an account</Link></p></section><aside className="form-aside"><span className="aside-quote">“A reader lives a thousand lives before he dies.”</span><span className="aside-byline">— George R. R. Martin</span></aside></main><footer className="site-footer"><span>Made for curious minds.</span><span>THE LIBRARY CATALOG · 2026</span></footer></div>;
}
