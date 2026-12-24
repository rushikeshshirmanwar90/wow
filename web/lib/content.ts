import domainsJson from '@/content/domains.json';
import faqsJson from '@/content/faqs.json';
import pagesJson from '@/content/pages.json';
import policiesJson from '@/content/policies.json';
import siteJson from '@/content/site.json';

export type Domain = { slug: string; name: string; tagline: string; summary: string; goodFit: string; skills: string[]; tools: string[]; projects: { title: string; brief: string }[] };
export type Plan = { id: string; name: string; months: number; weeks: number; price: number; projects: number; includes: string[] };
export type Policy = { title: string; sections: { heading: string; paragraphs: string[] }[] };
export const domains: Domain[] = domainsJson.domains;
export const plans: Plan[] = siteJson.plans;
export const faqs = faqsJson.faqs;
export const pages = pagesJson;
export const policies: Record<'privacy' | 'terms' | 'refunds', Policy> = policiesJson;
export const site = siteJson;
export const domainName = (slug: string) => domains.find((d) => d.slug === slug)?.name ?? slug;
export const planOf = (id: string) => plans.find((p) => p.id === id);
export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
/** Company details still written as "[...]" are not filled in yet: returns null for those. */
export const detail = (v: string) => (v.startsWith('[') ? null : v);
export const formatDate = (iso: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(iso));
