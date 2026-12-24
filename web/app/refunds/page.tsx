import type { Metadata } from 'next';
import { policies } from '@/lib/content';
import { PolicyPage } from '@/components/PolicyPage';

export const metadata: Metadata = {
  title: policies.refunds.title,
  description: 'WOW refund policy.',
};

export default function RefundsPage() {
  return <PolicyPage policy={policies.refunds} />;
}
