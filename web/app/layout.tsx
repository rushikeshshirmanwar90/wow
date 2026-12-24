import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Newsreader } from 'next/font/google';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import './globals.css';
const serif = Newsreader({ subsets: ['latin'], variable: '--font-serif', axes: ['opsz'], style: ['normal', 'italic'], display: 'swap' });
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3100')),
  title: { default: 'WOW | Work-from-home internships for students', template: '%s | WOW' },
  description: 'Online, project-based internships for students in India. 2, 4 or 6 months.',
  openGraph: { type: 'website', siteName: 'WOW', locale: 'en_IN' },
};
export const viewport: Viewport = { themeColor: '#FFFFFF' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${serif.variable} ${sans.variable}`}>
      <body><a href="#main" className="skip">Skip to main content</a><Header /><main id="main">{children}</main><Footer /></body>
    </html>
  );
}
