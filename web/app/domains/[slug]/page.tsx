import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHead } from '@/components/PageHead';
import { Plans } from '@/components/Plans';
import { domains, plans } from '@/lib/content';
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => domains.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; const d = domains.find((x) => x.slug === slug);
  return d ? { title: `${d.name} internship`, description: `${d.tagline}. ${d.summary}` } : { title: 'Domain not found' };
}
export default async function DomainPage({ params }: Props) {
  const { slug } = await params; const d = domains.find((x) => x.slug === slug);
  if (!d) notFound();
  return (<>
    <PageHead title={d.name} lede={`${d.tagline}.`}><div className="actions" style={{ marginTop: 28 }}><Link className="btn" href={`/apply?domain=${slug}`}>Apply for this domain</Link><a className="btn btn-quiet" href="#projects">See the projects</a></div></PageHead>
    <section className="wrap section-tight about-domain"><p className="heading">{d.summary}</p>
      <div><h2 className="subhead">Who it suits</h2><p className="muted">{d.goodFit} No experience needed.</p></div>
      <div><h2 className="subhead">What you practise</h2><ul className="muted">{d.skills.map((s) => <li key={s}>{s}</li>)}</ul></div>
      <div><h2 className="subhead">Tools, all free to start</h2><ul className="muted">{d.tools.map((s) => <li key={s}>{s}</li>)}</ul></div></section>
    <section id="projects" style={{ background: 'var(--sand)' }}><div className="wrap section"><h2 className="title">The projects</h2>
      <ol className="timeline">{d.projects.map((p, i) => <li key={p.title}><p className="timeline-weeks">Weeks {i * 4 + 1} to {i * 4 + 4}</p><div><h3 className="heading">{p.title}</h3><p>{p.brief}</p></div><p className="small muted">In the {new Intl.ListFormat('en', { type: 'conjunction' }).format(plans.filter((x) => x.projects > i).map((x) => String(x.months)))} month {plans.filter((x) => x.projects > i).length > 1 ? 'plans' : 'plan'}</p></li>)}</ol></div></section>
    <section className="wrap section"><h2 className="title" style={{ marginBottom: 'clamp(32px, 5vw, 56px)' }}>Choose a duration</h2><Plans domain={slug} /></section>
  </>);
}
