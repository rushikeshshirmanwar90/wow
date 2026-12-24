import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import VerifyForm from '@/components/VerifyForm';

export const metadata: Metadata = {
  title: 'Verify a certificate',
  description: 'Verify a WOW certificate of completion.',
};

export default function VerifyPage() {
  return (
    <>
      <PageHead title="Verify a certificate" lede="Colleges and employers can check here that a certificate is real. The ID is printed on it." />
      <div className="wrap section-tight narrow"><VerifyForm /></div>
    </>
  );
}
