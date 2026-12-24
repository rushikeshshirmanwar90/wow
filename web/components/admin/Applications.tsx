'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApplicationPanel } from './ApplicationPanel';
import { STATUS_LABELS } from './labels';
import { api, ApiError, type AdminList, type ApplicationStatus } from '@/lib/api';
import { domainName, formatDate, planOf } from '@/lib/content';
export function Applications({ onSignedOut }: { onSignedOut: () => void }) {
  const [status, setStatus] = useState<ApplicationStatus | ''>('');
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [list, setList] = useState<AdminList | null>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const latest = useRef(0), signedOut = useRef(onSignedOut);
  signedOut.current = onSignedOut;
  useEffect(() => { const t = setTimeout(() => { setQ(search); setPage(1); }, 300); return () => clearTimeout(t); }, [search]);
  const load = useCallback(async () => {
    const mine = ++latest.current;
    try { const data = await api<AdminList>(`/admin/applications?${new URLSearchParams({ status, q, page: String(page) })}`); if (mine === latest.current) { setList(data); setError(''); } }
    catch (e) { if (mine !== latest.current) return; if (e instanceof ApiError && e.status === 401) signedOut.current(); else setError((e as Error).message); }
  }, [status, q, page]);
  useEffect(() => { void load(); }, [load]);
  const all = list ? Object.values(list.counts).reduce((a, b) => a + b, 0) : 0;
  const filter = (value: ApplicationStatus | '', label: string, n: number) => <button key={value} className="filter" aria-pressed={status === value} onClick={() => { setStatus(value); setPage(1); }}>{label} <span>{n}</span></button>;
  return (
    <div className="wrap admin-main">
      <div className="admin-head"><h1 className="title">Applications</h1><div className="field"><label htmlFor="search" className="sr">Search</label><input id="search" className="input" type="search" placeholder="Search name, email, college or reference" value={search} onChange={(e) => setSearch(e.target.value)} /></div></div>
      {list && <div className="filters" role="group" aria-label="Filter by status">{filter('', 'All', all)}{(Object.keys(STATUS_LABELS) as ApplicationStatus[]).map((s) => filter(s, STATUS_LABELS[s], list.counts[s]))}</div>}
      {error && <div className="notice notice-error" role="alert">{error} <button className="link plain" onClick={() => void load()}>Try again</button></div>}
      {!list && !error && <p>Loading…</p>}
      {list && (list.items.length === 0 ? <div className="card"><p className="heading">{all === 0 ? 'No applications yet.' : 'Nothing matches this search.'}</p><p className="muted">{all === 0 ? 'New applications appear here as soon as a student sends the form.' : 'Try another word or choose All.'}</p></div> :
        <div className="table-wrap"><table className="table"><thead><tr><th>Student</th><th>Domain</th><th>Duration</th><th>Applied</th><th>Status</th><th><span className="sr">Open</span></th></tr></thead>
          <tbody>{list.items.map((a) => <tr key={a.id}><td><strong>{a.name}</strong><br /><span className="muted small">{a.college}</span></td><td>{domainName(a.domain)}</td><td>{planOf(a.plan)?.months} months</td><td>{formatDate(a.createdAt)}</td><td><span className={`status status-${a.status}`}>{STATUS_LABELS[a.status]}</span></td><td><button className="btn btn-quiet btn-small" onClick={() => setOpen(a.id)} aria-label={`Open ${a.name}`}>Open</button></td></tr>)}</tbody></table></div>)}
      {list && list.pages > 1 && <div className="actions"><button className="btn btn-quiet btn-small" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {list.page} of {list.pages}</span><button className="btn btn-quiet btn-small" disabled={page >= list.pages} onClick={() => setPage(page + 1)}>Next</button></div>}
      {open && <ApplicationPanel key={open} id={open} onClose={() => setOpen(null)} onChanged={() => void load()} onSignedOut={() => signedOut.current()} />}
    </div>
  );
}
