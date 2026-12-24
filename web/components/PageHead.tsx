import type { ReactNode } from 'react';
export function PageHead({ title, lede, children }: { title: string; lede?: string; children?: ReactNode }) {
  return <header className="page-head"><div className="wrap page-head-in"><h1 className="title">{title}</h1><div className="page-head-side">{lede && <p className="lede">{lede}</p>}{children}</div></div></header>;
}
