import type { Metadata } from 'next';
import { policies } from '@/lib/content';
import { PolicyPage } from '@/components/PolicyPage';

export const metadata: Metadata = {
  title: policies.privacy.title,
  description: 'WOW privacy policy.',
};

export default function PrivacyPage() {
  return <PolicyPage policy={policies.privacy} />;
}
