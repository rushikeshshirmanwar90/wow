import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { Admin, Session } from '../models/Admin.js';
import { Application } from '../models/Application.js';
import { Certificate } from '../models/Certificate.js';
import { loginSchema, adminUpdateSchema, listQuerySchema } from '../lib/validators.js';
import { canTransition, STATUSES } from '../lib/status.js';
import { toCsv } from '../lib/csv.js';
import { PLANS } from '../lib/catalog.js';
import { COOKIE, HttpError, parse, readCookie, requireAdmin } from '../lib/http.js';
import { hashToken, newToken, publicId, verifyPassword } from '../lib/security.js';

const HOURS = 12;
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function adminRoutes({ limits = true, secure = false, store } = {}) {
  const cookie = { httpOnly: true, sameSite: 'strict', secure, path: '/' };
  const r = Router();
  r.use((_q, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  r.post('/login', rateLimit({ windowMs: 15 * 60_000, limit: 8, store: store?.('login'), skipSuccessfulRequests: true, legacyHeaders: false, skip: () => !limits, message: { error: 'Too many attempts. Please wait 15 minutes.' } }), async (req, res) => {
    const { email, password } = parse(loginSchema, req.body);
    const admin = await Admin.findOne({ email }).select('+passwordHash');
    if (!(await verifyPassword(password, admin?.passwordHash))) throw new HttpError(401, 'Email or password is incorrect.');
    const token = newToken();
    await Session.create({ tokenHash: hashToken(token), admin: admin._id, expiresAt: new Date(Date.now() + HOURS * 3600_000) });
    res.cookie(COOKIE, token, { ...cookie, maxAge: HOURS * 3600_000 }).json({ email: admin.email });
  });
  r.post('/logout', async (req, res) => {
    const t = readCookie(req); if (t) await Session.deleteOne({ tokenHash: hashToken(t) });
    res.clearCookie(COOKIE, cookie).json({ ok: true });
  });
  r.use(requireAdmin);
  r.get('/me', (req, res) => res.json({ email: req.admin.email }));

  r.get('/applications', async (req, res) => {
    const { status, q, page } = parse(listQuerySchema, req.query);
    const filter = {};
    if (status) filter.status = status;
    if (q) { const re = new RegExp(escapeRe(q), 'i'); filter.$or = [{ name: re }, { email: re }, { college: re }, { reference: re }]; }
    const size = 20;
    const [items, total, grouped] = await Promise.all([
      Application.find(filter).sort({ createdAt: -1 }).skip((page - 1) * size).limit(size).select('reference name email college domain plan status createdAt').lean(),
      Application.countDocuments(filter),
      Application.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
    ]);
    res.json({ items: items.map(({ _id, ...a }) => ({ id: String(_id), ...a })), total, page, pages: Math.max(1, Math.ceil(total / size)), counts: Object.fromEntries(STATUSES.map((s) => [s, grouped.find((g) => g._id === s)?.n ?? 0])) });
  });
  r.get('/applications.csv', async (_req, res) => {
    const rows = await Application.find().sort({ createdAt: -1 }).lean();
    const cols = ['reference', 'name', 'email', 'phone', 'college', 'domain', 'plan', 'status', 'createdAt', 'startedAt', 'completedAt'];
    res.type('text/csv').attachment('wow-applications.csv').send(toCsv(rows, cols));
  });
  const load = async (id) => {
    const a = mongoose.isValidObjectId(id) && await Application.findById(id);
    if (!a) throw new HttpError(404, 'Application not found.');
    return a;
  };
  const view = async (a) => {
    const { _id, __v, consentAt, ...rest } = a.toObject();
    return { id: String(_id), ...rest, certificateId: (await Certificate.findOne({ application: _id }).lean())?.certificateId ?? null };
  };
  r.get('/applications/:id', async (req, res) => res.json(await view(await load(req.params.id))));
  r.patch('/applications/:id', async (req, res) => {
    const { status, note } = parse(adminUpdateSchema, req.body);
    const a = await load(req.params.id);
    const from = a.status;
    const set = {};
    if (note !== undefined) set.note = note;
    if (status && status !== from) {
      if (!canTransition(from, status)) throw new HttpError(409, `An application cannot move from ${from} to ${status}.`);
      set.status = status;
      if (status === 'active') set.startedAt = new Date();
      if (status === 'completed') set.completedAt = new Date();
    }
    // Matching on the old status stops two admins from applying conflicting changes.
    const updated = await Application.findOneAndUpdate({ _id: a._id, status: from }, { $set: set }, { returnDocument: 'after' });
    if (!updated) throw new HttpError(409, 'This application was just changed by someone else. Reload and try again.');
    res.json(await view(updated));
  });
  r.delete('/applications/:id', async (req, res) => {
    const a = await load(req.params.id);
    await Certificate.deleteOne({ application: a._id }); // first, so a certificate never outlives its application
    await a.deleteOne();
    res.json({ ok: true });
  });
  r.post('/applications/:id/certificate', async (req, res) => {
    const a = await load(req.params.id);
    if (a.status !== 'completed') throw new HttpError(409, 'Certificates can only be issued for completed work.');
    if (!(await Certificate.exists({ application: a._id }))) {
      try {
        await Certificate.create({ certificateId: publicId('CERT', 12), application: a._id, name: a.name, domain: a.domain, months: PLANS[a.plan].months, startedAt: a.startedAt, completedAt: a.completedAt, issuedAt: new Date() });
      } catch (e) { if (e.code !== 11000) throw e; }
    }
    res.status(201).json(await view(a));
  });
  return r;
}
