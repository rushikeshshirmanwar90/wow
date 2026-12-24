import type { NextConfig } from 'next';
const headers = [
  { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];
const config: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: '/:path*', headers }],
  // On Vercel, pages/api/[...path].js runs Express inside this site. Elsewhere /api is passed to the separate Express server.
  rewrites: async () => process.env.VERCEL ? [] : [{ source: '/api/:path*', destination: `${process.env.API_URL ?? 'http://127.0.0.1:4000'}/api/:path*` }],
};
export default config;
