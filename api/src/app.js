import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { publicRoutes } from './routes/public.js';
import { adminRoutes } from './routes/admin.js';
import { HttpError } from './lib/http.js';

export function createApp({ webOrigin = 'http://localhost:3100', limits = true, secure = false, trustProxy = 'loopback', store } = {}) {
  const origins = [webOrigin].flat();
  const app = express();
  app.set('trust proxy', trustProxy); // by default only the local Next.js server may forward the visitor's address
  app.use(helmet());
  app.use(express.json({ limit: '20kb' }));
  app.use((req, _res, next) => {
    if (['GET', 'HEAD'].includes(req.method)) return next();
    if (req.headers.origin && !origins.includes(req.headers.origin)) throw new HttpError(403, 'Request blocked.');
    if (req.headers['content-type'] && !req.is('application/json')) throw new HttpError(415, 'Send JSON.');
    next();
  });
  app.get('/api/health', (_q, res) => { const ok = mongoose.connection.readyState === 1; res.status(ok ? 200 : 503).json({ ok }); });
  app.use('/api/admin', adminRoutes({ limits, secure, store }));
  app.use('/api', publicRoutes({ limits, store }));
  app.use((_q, _s, next) => next(new HttpError(404, 'Not found.')));
  app.use((err, _req, res, _next) => {
    if (err.code === 11000) err = new HttpError(409, 'There is already an open application for this email and domain.');
    const status = err.status ?? 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: err instanceof HttpError ? err.message : status < 500 ? 'The request could not be read.' : 'Something went wrong on our side. Please try again.', fields: err.fields });
  });
  return app;
}
