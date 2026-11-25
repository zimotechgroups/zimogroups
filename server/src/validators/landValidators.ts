import { z } from 'zod';
import { ALLOWED_ESTATE_LOCATIONS, LAND_LAYOUT_NAMES, LAND_AVAILABILITY_STATUSES } from '../types.js';

export const LandPlotCreateSchema = z.object({
  layoutId: z.string().optional(),
  layoutName: z.enum(LAND_LAYOUT_NAMES, {
    errorMap: () => ({ message: 'Layout name must be Senthoor Garden, Sri Vijayashakthi Nagar, or Om Sakthi Nagar.' }),
  }),
  tamilLayoutName: z.string().optional(),
  plotNumber: z.string().min(1, 'Plot number is required').max(20),
  propertyType: z.string().default('Residential Plot'),
  totalAreaSqFt: z.number().positive('Total area in square feet must be a positive number'),
  plotLength: z.string().optional().default('Not Provided'),
  plotWidth: z.string().optional().default('Not Provided'),
  facingDirection: z.string().optional().default('Contact for Details'),
  roadAccess: z.string().optional().default('Contact for Details'),
  surveyNumber: z.string().optional().default('Not Provided'),
  fullAddress: z.string().min(5, 'Address must be at least 5 characters').max(300),
  village: z.string().min(2, 'Village is required').max(100),
  town: z.string().optional(),
  taluk: z.string().min(2, 'Taluk is required').max(100),
  district: z.string().min(2, 'District is required').max(100),
  state: z.literal('Tamil Nadu').default('Tamil Nadu'),
  country: z.literal('India').default('India'),
  pinCode: z.string().regex(/^\d{6}$/, 'PIN Code must be a 6-digit postal code').or(z.literal('Not Provided')).optional().default('Not Provided'),
  coordinates: z
    .object({
      lat: z.number(),
      lng: z.number(),
    })
    .optional(),
  googleMapsCoordinates: z.string().optional(),
  googleMapsSearchRef: z.string().optional(),
  locationVerified: z.boolean().optional().default(false),
  nearbyLandmarks: z.array(z.string()).optional().default([]),
  propertyDescription: z.string().min(10, 'Description must be at least 10 characters').max(1500),
  price: z.number().positive().optional(),
  pricePerSqFt: z.number().positive().optional(),
  pricingType: z.enum(['fixed', 'negotiable', 'on_request']).optional().default('on_request'),
  priceVisible: z.boolean().optional().default(true),
  priceDisplay: z.string().optional().default('Contact for Price'),
  lastPriceUpdatedDate: z.string().optional(),
  propertyImages: z.array(z.string()).optional().default([]),
  layoutMap: z.string().optional().default('/images/estate/layouts/layout-placeholder.jpg'),
  galleryImages: z.array(z.string()).optional().default([]),
  availabilityStatus: z.enum(LAND_AVAILABILITY_STATUSES).default('Available'),
  dataVerificationStatus: z.enum(['Verified', 'Pending Verification', 'Unverified']).optional().default('Verified'),
  approvalStatus: z.enum(['Approved', 'Pending', 'Rejected']).optional().default('Approved'),
  approvedBy: z.string().optional(),
  penMarkingDetected: z.boolean().optional().default(false),
  soldMarkingConfirmed: z.boolean().optional(),
  verificationNotes: z.string().optional(),
  publishedDate: z.string().optional(),
});

export const LandPlotUpdateSchema = LandPlotCreateSchema.partial();

export const LandEnquirySchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(100),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^(?:\+91|91)?[6-9]\d{9}$/, 'Please provide a valid 10-digit Indian mobile number'),
  email: z.string().trim().email('Please provide a valid email address'),
  interestedLayout: z.enum(LAND_LAYOUT_NAMES, {
    errorMap: () => ({ message: 'Please select one of the 3 authorized layouts.' }),
  }),
  interestedPlotNumber: z.string().min(1, 'Interested Plot Number is required').max(20),
  plotId: z.string().optional(),
  message: z.string().max(1000).optional(),
  consent: z.literal(true, {
    errorMap: () => ({ message: 'You must consent to privacy terms before submitting.' }),
  }),
  hp_website: z.string().optional(),
});

