'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Logo } from './Logo';
const links = [['Domains', '/domains'], ['About Us', '/about'], ['Contact Us', '/contact']] as const;
export function Header() {
  const path = usePathname() ?? '';
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (menu.current) menu.current.open = false; }, [path]);
  if (path.startsWith('/admin')) return null;
  const items = <>{links.map(([label, href]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{label}</Link>)}<Link href="/apply" className="btn btn-small">Apply for internship</Link></>;
  return (
    <header className="header"><div className="wrap header-in">
      <Link href="/" className="brand" aria-label="WOW! home"><Logo className="logo" decorative /></Link>
      <nav className="nav" aria-label="Main">{items}</nav>
      <details className="menu" ref={menu} onKeyDown={(e) => { if (e.key === 'Escape' && menu.current) menu.current.open = false; }}><summary>Menu</summary><nav className="menu-panel" aria-label="Main">{items}</nav></details>
    </div></header>
  );
}
