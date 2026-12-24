'use client';
import { useState, type FormEvent } from 'react';
import { Logo } from '@/components/Logo';
import { api } from '@/lib/api';
export function Login({ onSignedIn }: { onSignedIn: () => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); setBusy(true); setError('');
    try { await api('/admin/login', { method: 'POST', body: { email: f.get('email'), password: f.get('password') } }); onSignedIn(); }
    catch (err) { setError((err as Error).message); setBusy(false); }
  }
  return (
    <div className="login"><form className="form card" onSubmit={submit} method="post">
      <Logo className="logo" /><h1 className="heading">Sign in to manage applications</h1>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <div className="field"><label htmlFor="email">Email</label><input className="input" id="email" name="email" type="email" autoComplete="username" required /></div>
      <div className="field"><label htmlFor="password">Password</label><input className="input" id="password" name="password" type="password" autoComplete="current-password" required /></div>
      <button className="btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form></div>
  );
}
