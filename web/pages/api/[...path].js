// Runs the Express API inside this site on Vercel. In local development next.config.ts sends /api to the separate server instead.
import mongoose from 'mongoose';
import { createApp } from '../../../api/src/app.js';
import { dbOptions } from '../../../api/src/lib/db.js';
import { MongoRateStore } from '../../../api/src/lib/rate-store.js';

export const config = { api: { bodyParser: false, externalResolver: true } };

const { WEB_ORIGIN, MONGODB_URI, VERCEL_PROJECT_PRODUCTION_URL, VERCEL_BRANCH_URL, VERCEL_URL } = process.env;
const origins = [WEB_ORIGIN, ...[VERCEL_PROJECT_PRODUCTION_URL, VERCEL_BRANCH_URL, VERCEL_URL].filter(Boolean).map((h) => `https://${h}`)].filter(Boolean);
// Vercel sets the visitor's address itself, so exactly one proxy is trusted.
const app = createApp({ webOrigin: origins, secure: true, trustProxy: 1, store: (name) => new MongoRateStore(name) });

let connecting;
function connect() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  connecting ??= mongoose.connect(MONGODB_URI, { ...dbOptions(MONGODB_URI), maxPoolSize: 5 }).finally(() => { connecting = undefined; });
  return connecting;
}

export default async function handler(req, res) {
  try {
    if (!MONGODB_URI) throw new Error('MONGODB_URI is not set.');
    await connect();
  } catch (e) {
    console.error('Database unavailable:', e.message);
    res.status(503).json({ error: 'This service is not available right now. Please try again later.' });
    return;
  }
  // Next adds its own helpers to these objects; Express must use its own.
  for (const k of ['query', 'cookies', 'body', 'preview', 'previewData', 'draftMode']) delete req[k];
  for (const k of ['status', 'send', 'json', 'redirect', 'revalidate', 'setDraftMode', 'setPreviewData', 'clearPreviewData']) delete res[k];
  await new Promise((resolve) => { res.on('close', resolve); app(req, res); });
}
