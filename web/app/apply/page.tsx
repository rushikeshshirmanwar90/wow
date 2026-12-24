import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import ApplyForm from '@/components/ApplyForm';
import { domains, faqs, plans } from '@/lib/content';

type SearchParams = Record<string, string | string[] | undefined>;

export const metadata: Metadata = {
  title: 'Apply for internship',
  description: 'Applying is free. You pay only if we offer you a place.',
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ApplyPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const domain = firstValue(params.domain);
  const plan = firstValue(params.plan);

  const initialDomain = domains.find((item) => item.slug === domain)?.slug ?? '';
  const initialPlan =
    plans.find((item) => item.id === plan)?.id ??
    plans.find((item) => item.id === 'builder')?.id ??
    plans[0]?.id ??
    'builder';

  return (
    <>
      <PageHead title="Apply for internship" lede="Applying is free. You pay only if we offer you a place." />
      <div className="wrap" style={{ paddingBottom: 'var(--space)' }}><ApplyForm initialDomain={initialDomain} initialPlan={initialPlan} />
        <section className="split" style={{ marginTop: 'var(--space)' }}><h2 className="title">About the fee</h2><div className="faq">{faqs.filter((f) => f.fee).map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}<details><summary>Will my college accept a paid internship?</summary><p>Rules differ for every college. Ask yours before you pay.</p></details></div></section>
      </div>
    </>
  );
}
