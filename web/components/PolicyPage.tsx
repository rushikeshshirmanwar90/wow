import { PageHead } from './PageHead';
import { site, type Policy } from '@/lib/content';
export function PolicyPage({ policy }: { policy: Policy }) {
  const id = (h: string) => h.toLowerCase().replace(/[^a-z]+/g, '-');
  return (<><PageHead title={policy.title} /><div className="wrap section-tight policy">
    <nav aria-label="On this page"><ul>{policy.sections.map((s) => <li key={s.heading}><a className="muted" href={`#${id(s.heading)}`}>{s.heading}</a></li>)}</ul></nav>
    <div className="prose">{site.policiesAreDraft && <p className="notice">This is a draft. The final version will be published before applications open.</p>}
      {policy.sections.map((s) => <section key={s.heading} id={id(s.heading)}><h2 className="heading">{s.heading}</h2>{s.paragraphs.map((p) => <p key={p}>{p}</p>)}</section>)}</div></div></>);
}
