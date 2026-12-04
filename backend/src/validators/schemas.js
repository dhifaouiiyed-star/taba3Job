import { z } from 'zod';
import { APPLICATION_STATUSES, APPLICATION_TYPES, WORK_MODES } from '../models/Application.js';

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address').max(254));

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters')
    .regex(/[A-Za-z]/, 'Password must contain a letter')
    .regex(/[0-9]/, 'Password must contain a number'),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required').max(128),
});

const optionalText = (max) => z.string().trim().max(max).optional().default('');

const link = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Link must be a valid http(s) URL');

const date = z
  .union([z.coerce.date(), z.literal(''), z.null()])
  .transform((v) => (v instanceof Date ? v : null))
  .refine((v) => v === null || !Number.isNaN(v.getTime()), 'Invalid date');

const applicationShape = {
  type: z.enum(APPLICATION_TYPES),
  company: z.string().trim().min(1, 'Company is required').max(120),
  position: z.string().trim().min(1, 'Position is required').max(160),
  location: optionalText(120),
  workMode: z.enum(WORK_MODES).optional().default('onsite'),
  link: link.optional().default(''),
  description: optionalText(5000),
  compensation: optionalText(80),
  status: z.enum(APPLICATION_STATUSES).optional().default('applied'),
  appliedAt: date.optional().default(null),
};

export const createApplicationSchema = z.object(applicationShape).strict();

// For updates every field is optional and nothing gets a default value.
export const updateApplicationSchema = z
  .object({
    type: applicationShape.type,
    company: applicationShape.company,
    position: applicationShape.position,
    location: z.string().trim().max(120),
    workMode: z.enum(WORK_MODES),
    link,
    description: z.string().trim().max(5000),
    compensation: z.string().trim().max(80),
    status: z.enum(APPLICATION_STATUSES),
    appliedAt: date,
  })
  .partial()
  .strict()
  .refine((obj) => Object.keys(obj).length > 0, 'Nothing to update');

export const listQuerySchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  type: z.enum(APPLICATION_TYPES).optional(),
  q: z.string().trim().max(100).optional(),
  sort: z.enum(['recent', 'oldest', 'company', 'applied']).optional().default('recent'),
  page: z.coerce.number().int().min(1).max(10_000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(24),
});
