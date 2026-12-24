import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/PageHead';
import { detail, pages, site } from '@/lib/content';
export const metadata: Metadata = { title: 'Contact us', description: 'How to reach WOW with a question about our internships.' };
export default function Contact() {
  const email = detail(site.email), phone = detail(site.phone), address = detail(site.address), c = pages.contact;
  return (<><PageHead title={c.title} lede={c.intro} />
    <div className="wrap section-tight split"><div className="stack" style={{ '--gap': '20px' } as React.CSSProperties}>
        <h2 className="heading">Before you write</h2><ul className="ticks">{c.beforeYouWrite.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="muted">Already applied? <Link className="link" href="/status">Check your application status</Link>.</p></div>
      <dl className="contact-list">
        <div><dt>Email</dt><dd>{email ? <a className="link" href={`mailto:${email}`}>{email}</a> : 'Coming soon'}</dd></div>
        <div><dt>Phone</dt><dd>{phone ? <a className="link" href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a> : 'Coming soon'}</dd></div>
        <div><dt>Office</dt><dd>{address ?? 'Coming soon'}</dd></div></dl></div></>);
}
