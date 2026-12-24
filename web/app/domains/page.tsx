import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/PageHead';
import { domains } from '@/lib/content';
export const metadata: Metadata = { title: 'Domains', description: 'Six work-from-home internship domains, each with up to six projects.' };
export default function DomainsPage() {
  return (<><PageHead title="Domains" lede="Six kinds of work. Each one starts from the basics and builds to a capstone project." />
    <div className="wrap section-tight"><ul className="domain-grid">{domains.map((d) => (
      <li key={d.slug}><Link className="domain-card" href={`/domains/${d.slug}`}><h2 className="heading">{d.name}</h2><p className="muted">{d.tagline}</p><p className="domain-first"><span className="small muted">First project</span><br />{d.projects[0].title}</p><p className="small muted domain-tools">{d.tools.join(', ')}</p></Link></li>))}</ul></div></>);
}
