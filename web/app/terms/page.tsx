import type { Metadata } from 'next';
import { policies } from '@/lib/content';
import { PolicyPage } from '@/components/PolicyPage';

export const metadata: Metadata = {
  title: policies.terms.title,
  description: 'WOW terms of service.',
};

export default function TermsPage() {
  return <PolicyPage policy={policies.terms} />;
}
