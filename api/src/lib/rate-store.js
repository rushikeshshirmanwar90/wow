import { createHash } from 'node:crypto';
import mongoose from 'mongoose';
const schema = new mongoose.Schema({ _id: String, hits: Number, expiresAt: Date }, { versionKey: false });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const RateLimit = mongoose.model('RateLimit', schema);

/** Shares rate limits through MongoDB, for hosts that run many short-lived copies of the API. Addresses are stored hashed. */
export class MongoRateStore {
  constructor(name) { this.name = name; }
  init({ windowMs }) { this.windowMs = windowMs; }
  id(key) { return createHash('sha256').update(`${this.name}:${key}`).digest('hex'); }
  async increment(key, retry = true) {
    const now = new Date(), open = { $gt: ['$expiresAt', now] };
    try {
      const d = await RateLimit.collection.findOneAndUpdate({ _id: this.id(key) }, [{ $set: { hits: { $cond: [open, { $add: ['$hits', 1] }, 1] }, expiresAt: { $cond: [open, '$expiresAt', new Date(+now + this.windowMs)] } } }], { upsert: true, returnDocument: 'after' });
      return { totalHits: d.hits, resetTime: d.expiresAt };
    } catch (e) { if (e.code === 11000 && retry) return this.increment(key, false); throw e; }
  }
  async decrement(key) { await RateLimit.collection.updateOne({ _id: this.id(key), hits: { $gt: 0 } }, { $inc: { hits: -1 } }); }
  async resetKey(key) { await RateLimit.collection.deleteOne({ _id: this.id(key) }); }
}
