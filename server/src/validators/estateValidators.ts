import { z } from 'zod';

export const ALLOWED_ESTATE_LOCATIONS = ['Viluppuram', 'Panruti', 'Cuddalore'] as const;
export const TRANSACTION_TYPES = ['Sale', 'Rent', 'Lease'] as const;
export const PROPERTY_CATEGORIES = [
  'Residential',
  'Commercial',
  'Industrial',
  'Agricultural',
  'Mixed-use',
  'Transportation and infrastructure',
  'Recreational and open-space land',
] as const;

/**
 * Zod validation schema for Property Inquiries
 * Strictly validates that location is within Viluppuram, Panruti, or Cuddalore.
 * Distinctly validates category and transaction type.
 */
export const PropertyEnquirySchema = z.object({
  propertyId: z.string().optional(),
  propertyTitle: z.string().optional(),
  fullName: z.string().min(2, 'Full name must have at least 2 characters').max(100),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().regex(/^\+?[0-9]{10,14}$/, 'Phone number must be between 10 and 14 digits'),
  targetLocation: z.enum(ALLOWED_ESTATE_LOCATIONS, {
    errorMap: () => ({ message: 'ZIMO Estate operates exclusively in Viluppuram, Panruti, and Cuddalore, Tamil Nadu.' }),
  }),
  interestedCategory: z.enum(PROPERTY_CATEGORIES, {
    errorMap: () => ({ message: 'Invalid property category specified.' }),
  }),
  interestedTransactionType: z.enum(TRANSACTION_TYPES, {
    errorMap: () => ({ message: 'Transaction type must be Sale, Rent, or Lease.' }),
  }),
  message: z.string().max(2000).optional().default(''),
});

export type PropertyEnquiryInput = z.infer<typeof PropertyEnquirySchema>;

