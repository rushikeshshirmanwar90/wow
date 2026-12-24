import Link from 'next/link';
export default function NotFound() { return <div className="wrap page-top stack" style={{ '--gap': '24px' } as React.CSSProperties}><h1 className="title">This page does not exist.</h1><p className="lede">The link may be old or mistyped.</p><Link className="btn" href="/">Go to the home page</Link></div>; }
