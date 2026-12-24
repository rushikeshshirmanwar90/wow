import Link from 'next/link';
import { Planner } from '@/components/Planner';
import { Plans } from '@/components/Plans';
import { domains, faqs, site } from '@/lib/content';
export default function Home() {
  const sample = domains[1].projects[2];
  return (<>
    <div className="wrap">
      <div className="hero"><h1 className="display">An internship that fits in your room.</h1><div className="stack" style={{ '--gap': '24px' } as React.CSSProperties}><p className="lede">Work through project briefs at home, bring your doubts to group sessions, and earn a certificate by finishing the work.</p><div className="actions"><Link className="btn" href="/domains">Explore the domains</Link></div></div></div>
      <Planner />
    </div>
    <section className="section wrap"><div className="split" style={{ marginBottom: 'clamp(32px, 5vw, 64px)' }}><h2 className="title">Pick the work you want to be good at.</h2><p className="lede" style={{ alignSelf: 'end' }}>Every domain starts from the basics and ends with a capstone project.</p></div>
      <ul className="rows">{domains.map((d) => <li key={d.slug}><Link className="row-link" href={`/domains/${d.slug}`}><span className="heading">{d.name}</span><span className="muted">{d.tagline}</span><span aria-hidden="true">→</span></Link></li>)}</ul></section>
    <section style={{ background: 'var(--sand)' }}><div className="section wrap split" style={{ alignItems: 'center' }}>
      <div className="stack" style={{ '--gap': '24px' } as React.CSSProperties}><h2 className="title">You get a brief, not a video playlist.</h2><p className="lede">Each project tells you what to make and what to hand in. You do the work, bring your doubts to a group session, and submit.</p><p className="muted">On the 4 and 6 month plans, you also get written feedback on each project.</p></div>
      <figure className="brief"><figcaption className="small muted">Data analytics, project 3, weeks 9 to 12</figcaption><h3 className="heading" style={{ margin: '10px 0 14px' }}>{sample.title}</h3><p>{sample.brief}</p>
        <p className="subhead" style={{ margin: '24px 0 10px' }}>Hand in</p><ol><li>Your cleaned sheet, with a note of every change</li><li>Two charts with labelled units and sources</li><li>One page of findings, under 400 words</li></ol>
        <p className="subhead" style={{ margin: '24px 0 10px' }}>It is finished when</p><ol><li>Someone else can repeat your steps and get the same numbers</li><li>You name at least one thing the data cannot tell you</li></ol></figure>
    </div></section>
    <section className="section wrap" id="plans"><h2 className="title" style={{ marginBottom: 'clamp(32px, 5vw, 64px)' }}>Stay as long as the work needs.</h2><Plans showPrice={false} /></section>
    <section className="wrap" style={{ paddingBottom: 'var(--space)' }}><h2 className="title" style={{ marginBottom: 'clamp(32px, 5vw, 64px)' }}>How it works</h2><ol className="steps">{site.steps.map(([t, d]) => <li key={t}><h3 className="subhead">{t}</h3><p className="muted">{d}</p></li>)}</ol></section>
    <section style={{ background: 'var(--accent-soft)' }}><div className="section wrap split"><h2 className="title">Before you apply, know this.</h2><div className="stack heading" style={{ '--gap': '24px' } as React.CSSProperties}><p>This is a learning programme, not a job.</p><p>We do not promise you a job afterwards.</p><p>Ask your college whether it accepts this internship.</p><p>No finished work, no certificate.</p></div></div></section>
    <section className="section wrap split"><h2 className="title">Questions students ask</h2><div className="faq">{faqs.filter((f) => !f.fee).map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></section>
  </>);
}
