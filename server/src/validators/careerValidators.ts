import { z } from 'zod';

export const JOB_DIVISIONS = [
  'ZIMO Groups',
  'ZIMO Groups Corporate',
  'ZIMO Estate',
  'ZIMO Networks',
] as const;

export const CareerApplicationSchema = z.object({
  jobId: z.string().min(1, 'Job ID is required'),
  jobTitle: z.string().min(1, 'Job title is required'),
  division: z.enum(JOB_DIVISIONS),
  fullName: z.string().min(2, 'Full name must have at least 2 characters').max(100),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().regex(/^\+?[0-9]{10,14}$/, 'Phone number must be between 10 and 14 digits'),
  experienceYears: z.number().min(0).max(50),
  highestEducation: z.string().min(2, 'Please specify your highest qualification'),
  portfolioUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  coverLetter: z.string().max(3000).optional().default(''),
});

export type CareerApplicationInput = z.infer<typeof CareerApplicationSchema>;

