import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import type { CertificateResult } from '@/lib/api';
import { domainName, formatDate, plans } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Certificate',
  robots: { index: false, follow: false },
};

export default async function CertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let cert: CertificateResult | null = null;
  let notFound = false;
  let failed = false;

  try {
    const res = await fetch(
      `${process.env.API_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://127.0.0.1:4000')}/api/certificates/${encodeURIComponent(id)}`,
      { cache: 'no-store' }
    );
    if (res.status === 404) {
      notFound = true;
    } else if (!res.ok) {
      failed = true;
    } else {
      cert = (await res.json()) as CertificateResult;
    }
  } catch {
    failed = true;
  }

  if (notFound) {
    return (
      <div className="wrap page-top">
        <h1 className="title">No certificate found</h1>
        <p className="lede">Check the ID and try again.</p>
        <p>
          <Link className="link" href="/verify">
            Verify a certificate
          </Link>
        </p>
      </div>
    );
  }

  if (failed || !cert) {
    return (
      <div className="wrap page-top">
        <h1 className="title">We could not check this right now</h1>
        <p className="lede">Please try again in a few minutes.</p>
      </div>
    );
  }

  const plan = plans.find((p) => p.months === cert.months);
  const projects = plan?.projects ?? 0;

  return (
    <div className="wrap section-tight cert-page">
      <p className="notice no-print">This certificate is genuine and was issued by WOW.</p>
      <article className="cert">
        <header><Logo className="cert-logo" /><p className="small">Certificate ID<br /><strong>{cert.certificateId}</strong></p></header>
        <div className="cert-body">
          <h1 className="subhead">Certificate of completion</h1>
          <p className="cert-name">{cert.name}</p>
          <p className="lede">completed {projects} projects in {domainName(cert.domain)} on a {cert.months}-month work-from-home internship programme.</p>
        </div>
        <dl><div><dt>Started</dt><dd>{formatDate(cert.startedAt)}</dd></div><div><dt>Completed</dt><dd>{formatDate(cert.completedAt)}</dd></div><div><dt>Issued</dt><dd>{formatDate(cert.issuedAt)}</dd></div></dl>
      </article>
      <p className="small muted no-print">To save it, print this page and choose Save as PDF.</p>
    </div>
  );
}
