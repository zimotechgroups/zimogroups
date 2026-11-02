import { z } from 'zod';
import { NETWORKS_SERVICE_CATEGORIES } from '../types.js';

export const ProjectEnquirySchema = z.object({
  fullName: z
    .string({ required_error: 'Full name is required' })
    .min(2, 'Full name must contain at least 2 characters')
    .max(100, 'Full name must not exceed 100 characters')
    .regex(/^[a-zA-Z\s.'-]+$/, 'Full name may only contain letters, spaces, hyphens, and periods'),
  email: z
    .string({ required_error: 'Email address is required' })
    .email('Please enter a valid email address')
    .max(120, 'Email address must not exceed 120 characters'),
  organization: z
    .string()
    .max(100, 'Organization name must not exceed 100 characters')
    .optional()
    .default(''),
  serviceOfInterest: z
    .string({ required_error: 'Service of interest is required' })
    .refine((val) => NETWORKS_SERVICE_CATEGORIES.includes(val as any), {
      message: 'Selected service must be one of the proposed ZIMO Networks service categories',
    }),
  projectDescription: z
    .string({ required_error: 'Project description is required' })
    .min(10, 'Project description must be at least 10 characters long')
    .max(2000, 'Project description must not exceed 2000 characters'),
  consent: z
    .boolean({ required_error: 'Consent to privacy terms is mandatory' })
    .refine((val) => val === true, {
      message: 'You must review and consent to the privacy notice before submitting',
    }),
  hp_website: z
    .string()
    .optional()
    .refine((val) => !val || val.trim() === '', {
      message: 'Automated submission detected',
    }),
});

