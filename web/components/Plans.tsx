import Link from 'next/link';
import { plans, rupees } from '@/lib/content';
export function Plans({ domain, showPrice = true }: { domain?: string; showPrice?: boolean }) {
  return <div className="plans">{plans.map((p) => (
    <article key={p.id} className="card plan">
      {showPrice ? <div className="stack"><h3 className="subhead">{p.name}, {p.months} months</h3><p className="plan-price">{rupees(p.price)}</p></div> : <h3 className="plan-price">{p.months} months</h3>}
      <div><div className="mini" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} className={i < p.weeks ? 'on' : ''} />)}</div><p className="small muted" style={{ marginTop: 8 }}>{p.weeks} weeks</p></div>
      <ul>{p.includes.map((x) => <li key={x}>{x}</li>)}</ul>
      <Link className="btn btn-quiet" href={`/apply?plan=${p.id}${domain ? `&domain=${domain}` : ''}`}>Choose {p.months} months</Link>
    </article>))}</div>;
}
