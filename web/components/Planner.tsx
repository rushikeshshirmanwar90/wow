'use client';
import Link from 'next/link';
import { useState } from 'react';
import { domains, plans } from '@/lib/content';
export function Planner() {
  const [slug, setSlug] = useState(domains[0].slug);
  const [planId, setPlanId] = useState(plans[1].id);
  const domain = domains.find((d) => d.slug === slug)!, plan = plans.find((p) => p.id === planId)!;
  return (
    <section className="planner night" aria-label="Plan your internship">
      <div className="planner-top">
        <p className="planner-line">I want to learn <select aria-label="Domain" value={slug} onChange={(e) => setSlug(e.target.value)}>{domains.map((d) => <option key={d.slug} value={d.slug}>{d.name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}</option>)}</select><br />for <select aria-label="Duration" value={planId} onChange={(e) => setPlanId(e.target.value)}>{plans.map((p) => <option key={p.id} value={p.id}>{p.months} months</option>)}</select> from home.</p>
        <p className="planner-price" aria-live="polite"><strong>{plan.projects} projects</strong><span className="muted">over {plan.weeks} weeks</span></p>
      </div>
      <ol className="track">
        {domain.projects.map((p, i) => { const on = i < plan.projects; return (
          <li key={i} className={`block ${on ? 'block-on' : 'block-off'}`}>
            <div className="weeks" aria-hidden="true">{[0, 1, 2, 3].map((w) => <i key={w} style={{ '--i': i * 4 + w } as React.CSSProperties} />)}</div>
            <div><p className="small">Weeks {i * 4 + 1} to {i * 4 + 4}{on ? '' : <span className="sr"> (in longer plans)</span>}</p><p>{p.title}</p></div>
          </li>); })}
      </ol>
      <div className="actions"><Link className="btn btn-light" href={`/apply?domain=${slug}&plan=${planId}`}>Apply with this plan</Link></div>
    </section>
  );
}
