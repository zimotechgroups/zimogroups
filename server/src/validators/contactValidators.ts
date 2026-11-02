import { z } from 'zod';

export const ContactMessageSchema = z.object({
  fullName: z.string().min(2, 'Full name must have at least 2 characters').max(100),
  email: z.string().email('Please enter a valid email address'),
  phone: z
    .string()
    .regex(/^\+?[0-9]{10,14}$/, 'Phone number must be between 10 and 14 digits')
    .optional()
    .or(z.literal('')),
  subject: z.string().min(2, 'Subject must be provided').max(150),
  divisionInterest: z
    .enum(['General', 'ZIMO Estate', 'ZIMO Networks', 'Careers'])
    .default('General'),
  message: z.string().min(5, 'Message must be at least 5 characters').max(3000),
  // Mandatory privacy notice & consent: must be true
  consent: z
    .boolean()
    .default(true)
    .refine((val) => val === true, {
      message: 'You must provide consent in accordance with the Privacy Notice.',
    }),
  // Honeypot spam fields (must remain empty)
  honeypot: z
    .string()
    .optional()
    .refine((val) => !val || val.trim().length === 0, {
      message: 'Bot activity detected (honeypot triggered)',
    }),
  faxNumber: z
    .string()
    .optional()
    .refine((val) => !val || val.trim().length === 0, {
      message: 'Bot activity detected (honeypot triggered)',
    }),
});

export type ContactMessageInput = z.infer<typeof ContactMessageSchema>;
