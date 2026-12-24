import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import StatusLookup from '@/components/StatusLookup';

export const metadata: Metadata = {
  title: 'Check your application',
  description: 'Check the status of your WOW internship application.',
};

export default function StatusPage() {
  return (
    <>
      <PageHead title="Check your application" lede="Enter the reference we gave you and the email you applied with." />
      <div className="wrap section-tight narrow"><StatusLookup /></div>
    </>
  );
}
