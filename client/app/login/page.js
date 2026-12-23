'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function Login() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { token } = await api('/auth/login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
      localStorage.setItem('token', token);
      location.href = '/';
    } catch (err) { setError(err.message); setBusy(false); }
  }
  return (
    <form className="login" onSubmit={submit}>
      <h1>Doctor Tracker</h1>
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" required /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
