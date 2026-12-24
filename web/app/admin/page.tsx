'use client';
import { useCallback, useEffect, useState } from 'react';
import { Applications } from '@/components/admin/Applications';
import { Login } from '@/components/admin/Login';
import { Logo } from '@/components/Logo';
import { api, ApiError } from '@/lib/api';
export default function AdminPage() {
  const [state, setState] = useState<'loading' | 'out' | 'in' | 'error'>('loading');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const check = useCallback(async () => {
    try { setEmail((await api<{ email: string }>('/admin/me')).email); setState('in'); }
    catch (e) { if (e instanceof ApiError && e.status === 401) setState('out'); else { setError((e as Error).message); setState('error'); } }
  }, []);
  useEffect(() => { void check(); }, [check]);
  const signOut = async () => { try { await api('/admin/logout', { method: 'POST' }); setState('out'); } catch (e) { setError((e as Error).message); setState('error'); } };
  if (state === 'loading') return <p className="wrap section">Loading…</p>;
  if (state === 'error') return <div className="wrap section stack"><p className="notice notice-error" role="alert">{error}</p><button className="btn" onClick={() => { setState('loading'); void check(); }}>Try again</button></div>;
  if (state === 'out') return <Login onSignedIn={() => void check()} />;
  return (<>
    <header className="admin-bar"><div className="wrap"><Logo className="logo" /><span className="muted small">{email}</span><div className="actions"><a className="btn btn-quiet btn-small" href="/api/admin/applications.csv">Download CSV</a><button className="btn btn-quiet btn-small" onClick={signOut}>Sign out</button></div></div></header>
    <Applications onSignedOut={() => setState('out')} />
  </>);
}
