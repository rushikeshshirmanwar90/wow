'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { NEXT, STATUS_LABELS } from './labels';
import { api, ApiError, type AdminApplication, type ApplicationStatus } from '@/lib/api';
import { domainName, formatDate, planOf, rupees } from '@/lib/content';
export function ApplicationPanel({ id, onClose, onChanged, onSignedOut }: { id: string; onClose: () => void; onChanged: () => void; onSignedOut: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [a, setA] = useState<AdminApplication | null>(null);
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState<ApplicationStatus | 'delete' | null>(null);
  const run = async (request: () => Promise<AdminApplication>, done = '') => {
    setBusy(true); setError(''); setMessage('');
    try { const next = await request(); setA(next); setMessage(done); return next; }
    catch (e) { if (e instanceof ApiError && e.status === 401) onSignedOut(); else setError((e as Error).message); }
    finally { setBusy(false); }
  };
  useEffect(() => { dialog.current?.showModal(); void run(() => api<AdminApplication>(`/admin/applications/${id}`)).then((x) => x && setNote(x.note)); }, [id]);
  const move = async (status: ApplicationStatus) => { setConfirming(null); if (await run(() => api(`/admin/applications/${id}`, { method: 'PATCH', body: { status } }), `Status changed to ${STATUS_LABELS[status].toLowerCase()}.`)) onChanged(); };
  const remove = async () => {
    setBusy(true); setError('');
    try { await api(`/admin/applications/${id}`, { method: 'DELETE' }); onChanged(); dialog.current?.close(); }
    catch (e) { setBusy(false); setConfirming(null); if (e instanceof ApiError && e.status === 401) onSignedOut(); else setError((e as Error).message); }
  };
  const plan = a && planOf(a.plan);
  const weeks = a?.startedAt ? Math.floor((Date.now() - new Date(a.startedAt).getTime()) / 604_800_000) : 0;
  const warning = confirming === 'delete' ? `This permanently deletes ${a?.name}'s application${a?.certificateId ? ' and certificate. Anyone checking that certificate will be told it does not exist' : ''}. This cannot be undone.` : confirming === 'completed' ? `Confirm that all ${plan?.projects} projects are finished. ${weeks < (plan?.weeks ?? 0) ? `Only ${weeks} of ${plan?.weeks} weeks have passed, and the certificate will show the real dates. ` : ''}This cannot be undone.` : confirming === 'withdrawn' ? 'The student will see that the application was withdrawn. This cannot be undone.' : 'The student will see that you cannot offer a place this time.';
  return (
    <dialog className="panel" ref={dialog} onClose={onClose} aria-labelledby="panel-title">
      <div className="panel-top"><h2 className="heading" id="panel-title">{a?.name ?? 'Application'}</h2><button className="btn btn-quiet btn-small" onClick={() => dialog.current?.close()}>Close</button></div>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      {!a && !error && <p>Loading…</p>}
      {a && <>
        <p><span className={`status status-${a.status}`}>{STATUS_LABELS[a.status]}</span></p>
        {confirming ? <div className="notice stack"><p>{warning}</p><div className="actions"><button className="btn btn-small" disabled={busy} onClick={() => void (confirming === 'delete' ? remove() : move(confirming))}>{confirming === 'delete' ? 'Yes, delete' : 'Yes, continue'}</button><button className="btn btn-quiet btn-small" onClick={() => setConfirming(null)}>Cancel</button></div></div> :
          <div className="actions">{NEXT[a.status].map(([s, label], i) => <button key={s} className={`btn btn-small ${i ? 'btn-quiet' : ''}`} disabled={busy} onClick={() => ['completed', 'withdrawn', 'declined'].includes(s) ? setConfirming(s) : void move(s)}>{label}</button>)}
            {a.status === 'completed' && !a.certificateId && <button className="btn btn-small" disabled={busy} onClick={() => void run(() => api(`/admin/applications/${id}/certificate`, { method: 'POST' }), 'Certificate issued.')}>Issue certificate</button>}
            {a.certificateId && <Link className="btn btn-small" href={`/verify/${a.certificateId}`} target="_blank">View certificate</Link>}</div>}
        <p role="status" className="small">{message}</p>
        <dl className="facts"><dt>Reference</dt><dd>{a.reference}</dd><dt>Email</dt><dd><a className="link" href={`mailto:${a.email}`}>{a.email}</a></dd><dt>Phone</dt><dd><a className="link" href={`tel:+91${a.phone}`}>{a.phone}</a></dd><dt>College</dt><dd>{a.college}</dd><dt>Domain</dt><dd>{domainName(a.domain)}</dd><dt>Plan</dt><dd>{plan?.months} months, {rupees(plan?.price ?? 0)}</dd><dt>Applied</dt><dd>{formatDate(a.createdAt)}</dd>{a.startedAt && <><dt>Started</dt><dd>{formatDate(a.startedAt)}</dd></>}{a.completedAt && <><dt>Completed</dt><dd>{formatDate(a.completedAt)}</dd></>}</dl>
        {a.why && <div><h3 className="subhead">Why they applied</h3><p>{a.why}</p></div>}
        <div className="field"><label htmlFor="note">Private note</label><textarea id="note" className="input" maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} /><div><button className="btn btn-quiet btn-small" disabled={busy || note === a.note} onClick={() => void run(() => api(`/admin/applications/${id}`, { method: 'PATCH', body: { note } }), 'Note saved.')}>Save note</button></div></div>
        <div className="panel-end"><button className="btn btn-quiet btn-small btn-delete" disabled={busy} onClick={() => { setConfirming('delete'); dialog.current?.scrollTo({ top: 0 }); }}>Delete application</button></div>
      </>}
    </dialog>
  );
}
