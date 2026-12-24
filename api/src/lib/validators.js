import { z } from 'zod';
import { DOMAINS, PLANS } from './catalog.js';
import { STATUSES } from './status.js';

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(200, 'Email must be 200 characters or less.')
  .pipe(z.email('Enter a valid email address.'));

export const applicationSchema = z.object(
  {
    name: z.string().trim().min(1, 'Enter your name.').max(100, 'Name must be 100 characters or less.'),
    email: emailSchema,
    phone: z
      .string()
      .transform((value) => value.replace(/[ -]/g, ''))
      .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit Indian mobile number.')),
    college: z.string().trim().min(1, 'Enter your college.').max(150, 'College must be 150 characters or less.'),
    domain: z.enum(Object.keys(DOMAINS), { message: 'Choose a valid domain.' }),
    plan: z.enum(Object.keys(PLANS), { message: 'Choose a valid plan.' }),
    why: z.string().trim().max(500, 'Why must be 500 characters or less.').default(''),
    feeUnderstood: z.literal(true, { message: 'You must understand that you pay a fee.' }),
    privacy: z.literal(true, { message: 'You must accept the privacy policy.' }),
  },
  { strip: true }
);

export const statusLookupSchema = z.object({
  reference: z.string().trim().toUpperCase().min(1, 'Enter a reference.').max(40, 'Reference must be 40 characters or less.'),
  email: emailSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter a password.').max(200, 'Password must be 200 characters or less.'),
});

export const adminUpdateSchema = z
  .object({
    status: z.enum(STATUSES, { message: 'Choose a valid status.' }).optional(),
    note: z.string().max(2000, 'Note must be 2000 characters or less.').optional(),
  })
  .refine((data) => data.status !== undefined || data.note !== undefined, {
    message: 'Provide a status or a note.',
  });

export const listQuerySchema = z.preprocess(
  (input) => {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) {
      return input;
    }
    const cleaned = {};
    for (const [key, value] of Object.entries(input)) {
      if (typeof value === 'string' && value.trim() === '') {
        continue;
      }
      cleaned[key] = value;
    }
    return cleaned;
  },
  z.object({
    status: z.enum(STATUSES, { message: 'Choose a valid status.' }).optional(),
    q: z.string().trim().max(100, 'Search must be 100 characters or less.').optional(),
    page: z.coerce.number().int().min(1, 'Page must be at least 1.').max(10000, 'Page must be 10000 or less.').default(1),
  })
);
