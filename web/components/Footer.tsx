'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from './Logo';
import { detail, site } from '@/lib/content';
export function Footer() {
  const path = usePathname() ?? '';
  if (path.startsWith('/admin')) return null;
  const email = detail(site.email), legal = detail(site.legalName), address = detail(site.address);
  const list = (title: string, links: [string, string][]) => <nav aria-label={title}><p className="muted small">{title}</p><ul>{links.map(([l, h]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul></nav>;
  return (
    <footer className="footer night"><div className="wrap">
      <div className="footer-grid">
        <p className="heading" style={{ maxWidth: '14ch' }}>Your room is a fine place to start.</p>
        {list('Internships', [['Domains', '/domains'], ['Plans', '/#plans'], ['Apply', '/apply']])}
        {list('Students', [['Check application status', '/status'], ['Verify a certificate', '/verify'], ['Contact us', '/contact']])}
        {list('Company', [['About us', '/about'], ['Privacy', '/privacy'], ['Terms', '/terms'], ...(path === '/' ? [] : [['Refunds', '/refunds'] as [string, string]])])}
      </div>
      <Logo className="footer-mark" decorative />
      <p className="small muted">© {new Date().getFullYear()} {legal ?? 'WOW'}{address ? `, ${address}` : ''}{email && <> · <a href={`mailto:${email}`}>{email}</a></>}</p>
    </div></footer>
  );
}
