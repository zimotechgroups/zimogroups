import { z } from 'zod';
import { verifyResumeSignature } from './internshipValidators.js';

export { verifyResumeSignature };

export const JobApplicationSchema = z.object({
  jobId: z.string().min(1, 'Position reference is required'),
  fullName: z
    .string()
    .min(2, 'Full legal name must contain at least 2 characters')
    .max(100, 'Full name cannot exceed 100 characters'),
  email: z.string().email('Please enter a valid email address'),
  mobile: z
    .string()
    .regex(/^(?:\+?91)?[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number (e.g. 9876543210)'),
  education: z
    .string()
    .min(2, 'Please provide your highest completed or ongoing education qualification')
    .max(200, 'Education description cannot exceed 200 characters'),
  experienceYears: z.coerce
    .number()
    .min(0, 'Experience years must be 0 or greater')
    .max(50, 'Experience years cannot exceed 50'),
  skills: z
    .string()
    .min(2, 'Please list at least one relevant technical or professional skill')
    .max(500, 'Skills list cannot exceed 500 characters'),
  // Owner-approved extra fields
  currentLocation: z.string().max(100).optional().or(z.literal('')),
  noticePeriodDays: z.coerce.number().min(0).max(365).optional(),
  portfolioUrl: z.string().url('Must be a valid URL (e.g. https://linkedin.com/...)').optional().or(z.literal('')),
  coverLetter: z.string().max(2000, 'Cover note cannot exceed 2000 characters').optional().or(z.literal('')),
  // Mandatory candidate consent
  consent: z.literal(true, {
    errorMap: () => ({
      message: 'You must review and consent to candidate privacy terms and data retention policy before submitting.',
    }),
  }),
  // Honeypot spam trap
  hp_website: z.string().optional(),
});

export type JobApplicationInput = z.infer<typeof JobApplicationSchema>;

