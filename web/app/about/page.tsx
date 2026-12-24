import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/PageHead';
import { pages } from '@/lib/content';
export const metadata: Metadata = { title: 'About us', description: pages.about.intro };
export default function About() {
  return (<><PageHead title={pages.about.title} lede={pages.about.intro} />
    <div className="wrap section-tight">{pages.about.sections.map((s) => <section className="split ruled" key={s.heading}><h2 className="heading">{s.heading}</h2><p className="lede" style={{ color: 'var(--ink)' }}>{s.body}</p></section>)}
      <div className="ruled actions"><Link className="btn" href="/domains">See the domains</Link><Link className="btn btn-quiet" href="/contact">Ask us a question</Link></div></div></>);
}
