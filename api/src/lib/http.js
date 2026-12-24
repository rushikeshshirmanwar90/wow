import { hashToken } from './security.js';
import { Session } from '../models/Admin.js';
export class HttpError extends Error { constructor(status, message, fields) { super(message); this.status = status; this.fields = fields; } }
/** Validate a request body or query with a zod schema. */
export function parse(schema, data) {
  const r = schema.safeParse(data ?? {});
  if (r.success) return r.data;
  const fields = {};
  for (const i of r.error.issues) fields[i.path.join('.') || 'form'] ??= i.message;
  throw new HttpError(400, 'Please check the highlighted fields.', fields);
}
export const COOKIE = 'wow_admin';
export const readCookie = (req) => (req.headers.cookie ?? '').split(';').map((c) => c.trim()).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
export async function requireAdmin(req, _res, next) {
  const token = readCookie(req);
  const s = token && await Session.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } }).populate('admin');
  if (!s?.admin) throw new HttpError(401, 'Please sign in.');
  req.admin = s.admin; next();
}
