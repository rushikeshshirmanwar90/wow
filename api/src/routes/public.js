import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { Application } from '../models/Application.js';
import { Certificate } from '../models/Certificate.js';
import { applicationSchema, statusLookupSchema } from '../lib/validators.js';
import { HttpError, parse } from '../lib/http.js';
import { publicId } from '../lib/security.js';
import { OPEN_STATUSES } from '../lib/status.js';

export function publicRoutes({ limits = true, store } = {}) {
  const limit = (name, max, minutes) => rateLimit({ store: store?.(name), windowMs: minutes * 60_000, limit: max, standardHeaders: 'draft-8', legacyHeaders: false, skip: () => !limits, message: { error: 'Too many attempts. Please wait a few minutes and try again.' } });
  const r = Router();
  r.post('/applications', limit('apply', 10, 60), async (req, res) => {
    const { feeUnderstood, privacy, ...data } = parse(applicationSchema, req.body);
    const duplicate = () => new HttpError(409, 'There is already an open application for this email and domain. Check its status with your reference.');
    if (await Application.exists({ email: data.email, domain: data.domain, status: { $in: OPEN_STATUSES } })) throw duplicate();
    const doc = await Application.create({ ...data, reference: publicId('WOW'), consentAt: new Date() });
    res.status(201).json({ reference: doc.reference });
  });
  r.post('/applications/status', limit('status', 20, 15), async (req, res) => {
    const { reference, email } = parse(statusLookupSchema, req.body);
    const a = await Application.findOne({ reference, email }).lean();
    if (!a) throw new HttpError(404, 'We could not find an application with that reference and email.');
    const cert = await Certificate.findOne({ application: a._id }).lean();
    res.json({ reference: a.reference, name: a.name, domain: a.domain, plan: a.plan, status: a.status, appliedAt: a.createdAt, certificateId: cert?.certificateId ?? null });
  });
  r.get('/certificates/:id', limit('certificate', 60, 15), async (req, res) => {
    const c = await Certificate.findOne({ certificateId: String(req.params.id).toUpperCase() }).lean();
    if (!c) throw new HttpError(404, 'No certificate exists with this ID.');
    res.json({ certificateId: c.certificateId, name: c.name, domain: c.domain, months: c.months, startedAt: c.startedAt, completedAt: c.completedAt, issuedAt: c.issuedAt });
  });
  return r;
}
