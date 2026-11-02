import { z } from 'zod';

// Indian Mobile Format Validator:
// Accepts 10 digits starting with 6, 7, 8, or 9, with optional +91 or 0 prefix
const INDIAN_MOBILE_REGEX = /^(?:\+91|0)?[6-9]\d{9}$/;

export const PropertyEnquirySubmissionSchema = z.object({
  propertyId: z
    .string({ required_error: 'Property reference ID is required' })
    .min(1, 'Property reference ID cannot be empty')
    .max(50, 'Property reference ID is too long'),

  fullName: z
    .string({ required_error: 'Full name is required' })
    .trim()
    .min(2, 'Full name must contain at least 2 characters')
    .max(100, 'Full name cannot exceed 100 characters'),

  mobileNumber: z
    .string({ required_error: 'Mobile number is required' })
    .trim()
    .transform((val) => val.replace(/[\s-]/g, ''))
    .refine((val) => INDIAN_MOBILE_REGEX.test(val), {
      message: 'Please provide a valid Indian mobile number (10 digits starting with 6-9, e.g. 9876543210 or +919876543210)',
    }),

  email: z
    .string({ required_error: 'Email address is required' })
    .trim()
    .email('Please enter a valid email address')
    .max(255, 'Email address cannot exceed 255 characters'),

  message: z
    .string()
    .trim()
    .max(1000, 'Message cannot exceed 1000 characters')
    .optional()
    .default(''),

  consent: z.literal(true, {
    errorMap: () => ({
      message: 'You must provide consent for ZIMO Estate to contact you regarding this property inquiry',
    }),
  }),

  hp_website: z.string().optional().default(''), // Honeypot anti-spam field
});

export type PropertyEnquirySubmissionInput = z.infer<typeof PropertyEnquirySubmissionSchema>;

