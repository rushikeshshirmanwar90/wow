import mongoose from 'mongoose';
import { DOMAINS, PLANS } from '../lib/catalog.js';
import { OPEN_STATUSES, STATUSES } from '../lib/status.js';

const applicationSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    college: { type: String, required: true },
    domain: { type: String, required: true, enum: Object.keys(DOMAINS) },
    plan: { type: String, required: true, enum: Object.keys(PLANS) },
    why: { type: String, default: '' },
    status: { type: String, enum: STATUSES, default: 'new' },
    note: { type: String, default: '' },
    consentAt: { type: Date, required: true },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

applicationSchema.index({ status: 1, createdAt: -1 });
applicationSchema.index(
  { email: 1, domain: 1 },
  { unique: true, partialFilterExpression: { status: { $in: OPEN_STATUSES } } }
);

export const Application = mongoose.model('Application', applicationSchema);
