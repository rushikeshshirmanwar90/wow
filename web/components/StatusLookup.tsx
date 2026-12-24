'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import type { StatusResult } from '@/lib/api';
import Link from 'next/link';
import { domainName, formatDate, planOf } from '@/lib/content';
import type { FormEvent } from 'react';

const SENTENCES: Record<StatusResult['status'], string> = {
  new: 'We have your application and have not reviewed it yet.',
  reviewing: 'We are reading your application.',
  offered: 'We have offered you a place. We will email you how to pay the one-time fee.',
  active: 'Your internship is running.',
  completed: 'You have completed your internship.',
  declined: 'We are not able to offer you a place this time.',
  withdrawn: 'This application was withdrawn.',
};

const LABELS: Record<StatusResult['status'], string> = {
  new: 'Received',
  reviewing: 'In review',
  offered: 'Place offered',
  active: 'Running',
  completed: 'Completed',
  declined: 'Declined',
  withdrawn: 'Withdrawn',
};

const STEPS: StatusResult['status'][] = ['new', 'reviewing', 'offered', 'active', 'completed'];

export default function StatusLookup() {
  const [reference, setReference] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<StatusResult | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (!reference.trim() || !email.trim()) {
      setError('Please enter your reference and email.');
      return;
    }
    setLoading(true);
    try {
      const data = await api<StatusResult>('/applications/status', {
        method: 'POST',
        body: { reference: reference.trim(), email: email.trim() },
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong on our side. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="stack">
      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="field-pair">
          <div className="field">
            <label htmlFor="reference">Reference</label>
            <input
              className="input"
              id="reference"
              value={reference}
              placeholder="WOW-"
              autoComplete="off"
              onChange={(e) => setReference(e.target.value)}
              aria-invalid={error ? 'true' : undefined}
            />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              className="input"
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={error ? 'true' : undefined}
            />
          </div>
        </div>
        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Checking…' : 'Check status'}
        </button>
      </form>

      {error && (
        <div className="notice notice-error" role="alert">
          {error}
        </div>
      )}

      <div aria-live="polite">
        {result && (
          <section className="card result">
            <div><h2 className="heading">{SENTENCES[result.status]}</h2></div>
            {STEPS.includes(result.status) && (
              <ol className="progress">
                {STEPS.map((step, i) => {
                  const at = STEPS.indexOf(result.status);
                  return <li key={step} className={i <= at ? 'done' : ''} aria-current={i === at ? 'step' : undefined}>{LABELS[step]}</li>;
                })}
              </ol>
            )}
            <dl className="facts">
              <dt>Name</dt><dd>{result.name}</dd>
              <dt>Domain</dt><dd>{domainName(result.domain)}</dd>
              <dt>Duration</dt><dd>{planOf(result.plan)?.months} months</dd>
              <dt>Applied</dt><dd>{formatDate(result.appliedAt)}</dd>
            </dl>
            {result.certificateId && <div><Link className="btn" href={`/verify/${result.certificateId}`}>View certificate</Link></div>}
          </section>
        )}
      </div>
    </div>
  );
}
