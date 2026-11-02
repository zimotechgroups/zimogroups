import { Router, Response } from 'express';
import { z } from 'zod';
import type { PropertyListing, PropertyImageMetadata, UserRole } from '../types.js';
import {
  ALLOWED_ESTATE_LOCATIONS,
  PROPERTY_CATEGORIES,
  TRANSACTION_TYPES,
  PROPERTY_PUBLISH_STATUSES,
  PROPERTY_LIFECYCLE_STATUSES,
} from '../types.js';
import { SERVER_DEMO_PROPERTIES } from './propertiesRoutes.js';
import { enquiryStore } from '../data/enquiryStore.js';
import { auditStore } from '../data/auditStore.js';
import {
  requireAuth,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/authMiddleware.js';

export const adminRouter = Router();

// Apply requireAuth to ALL admin endpoints without exception
adminRouter.use(requireAuth);

// Managed mutable property repository for Estate Admin
let adminProperties: PropertyListing[] = [...(SERVER_DEMO_PROPERTIES as PropertyListing[])];

export function resetAdminProperties(): void {
  adminProperties = [...(SERVER_DEMO_PROPERTIES as PropertyListing[])];
}

const ESTATE_ADMIN_ROLES: UserRole[] = [
  'superadmin',
  'super_admin',
  'estate_admin',
  'estate_manager',
];

/**
 * 1. GET /api/admin/estate/dashboard-summary
 * Summary counts by status, location, transaction type, and lifecycle
 */
adminRouter.get(
  '/estate/dashboard-summary',
  requireRole(ESTATE_ADMIN_ROLES),
  async (_req: AuthenticatedRequest, res: Response): Promise<any> => {
    const total = adminProperties.length;
    const published = adminProperties.filter((p) => p.status === 'published').length;
    const drafts = adminProperties.filter((p) => p.status === 'draft').length;
    const archived = adminProperties.filter((p) => p.status === 'archived').length;

    // Location distribution (Viluppuram, Panruti, Cuddalore)
    const byLocation: Record<string, number> = {
      Viluppuram: adminProperties.filter((p) => p.location === 'Viluppuram').length,
      Panruti: adminProperties.filter((p) => p.location === 'Panruti').length,
      Cuddalore: adminProperties.filter((p) => p.location === 'Cuddalore').length,
    };

    // Lifecycle status counts
    const byLifecycle: Record<string, number> = {
      Available: adminProperties.filter((p) => p.lifecycleStatus === 'Available' || !p.lifecycleStatus).length,
      Sold: adminProperties.filter((p) => p.lifecycleStatus === 'Sold').length,
      Rented: adminProperties.filter((p) => p.lifecycleStatus === 'Rented').length,
      Leased: adminProperties.filter((p) => p.lifecycleStatus === 'Leased').length,
      'Under Negotiation': adminProperties.filter((p) => p.lifecycleStatus === 'Under Negotiation').length,
    };

    // Enquiries summary
    const allEnquiries = await enquiryStore.getAll();
    const pendingEnquiries = allEnquiries.filter((e) => e.status === 'Received').length;

    return res.status(200).json({
      success: true,
      data: {
        properties: {
          total,
          published,
          drafts,
          archived,
          byLocation,
          byLifecycle,
        },
        enquiries: {
          total: allEnquiries.length,
          pending: pendingEnquiries,
        },
      },
    });
  }
);

/**
 * 2. GET /api/admin/estate/properties
 * List with search, status/location/category filters, and pagination
 */
adminRouter.get(
  '/estate/properties',
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const { search, location, category, status, page = '1', limit = '10' } = req.query;

    let filtered = [...adminProperties];

    if (location && location !== 'All') {
      filtered = filtered.filter((p) => p.location === location);
    }

    if (category && category !== 'All') {
      filtered = filtered.filter((p) => p.category === category);
    }

    if (status && status !== 'All') {
      filtered = filtered.filter((p) => p.status === status);
    }

    if (search && String(search).trim() !== '') {
      const q = String(search).trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.id.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q)
      );
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 10));
    const total = filtered.length;
    const totalPages = Math.ceil(total / limitNum) || 1;
    const startIndex = (pageNum - 1) * limitNum;
    const paginated = filtered.slice(startIndex, startIndex + limitNum);

    return res.status(200).json({
      success: true,
      data: {
        properties: paginated,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
      },
    });
  }
);

const PropertyPayloadSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(3, 'Title must contain at least 3 characters').max(150),
  category: z.enum(PROPERTY_CATEGORIES, {
    errorMap: () => ({ message: 'Category must be one of the approved corporate classifications.' }),
  }),
  transactionType: z.enum(TRANSACTION_TYPES, {
    errorMap: () => ({ message: 'Transaction type must be Sale, Rent, or Lease.' }),
  }),
  location: z.enum(ALLOWED_ESTATE_LOCATIONS, {
    errorMap: () => ({ message: 'Location MUST be strictly Viluppuram, Panruti, or Cuddalore.' }),
  }),
  addressSummary: z.string().optional().default(''),
  landArea: z.number().positive('Land area must be a positive number'),
  areaUnit: z.enum(['sq.ft', 'acres', 'ground', 'cents']),
  price: z.number().positive().optional(),
  priceDisplay: z.string().optional(),
  rentLeaseTerms: z.string().optional(),
  mainImage: z.string().optional().default('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80'),
  galleryImages: z.array(z.string()).optional().default([]),
  images: z
    .array(
      z.object({
        id: z.string(),
        url: z.string(),
        sizeBytes: z.number(),
        mimeType: z.string(),
        altText: z.string(),
        isMain: z.boolean(),
        order: z.number(),
      })
    )
    .optional(),
  shortDescription: z.string().min(10, 'Short description must have at least 10 characters').max(300),
  description: z.string().optional().default(''),
  features: z.array(z.string()).optional().default([]),
  status: z.enum(PROPERTY_PUBLISH_STATUSES).default('draft'),
  lifecycleStatus: z.enum(PROPERTY_LIFECYCLE_STATUSES).default('Available'),
});

/**
 * 3. POST /api/admin/estate/properties
 * Add new property listing with full server-side validation
 */
adminRouter.post(
  '/estate/properties',
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const parseResult = PropertyPayloadSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed for property record.',
        issues: parseResult.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      });
    }

    const data = parseResult.data;
    const newId = data.id || `EST-PROP-${Date.now()}`;

    // Normalize area in sq.ft
    let areaSqFt = data.landArea;
    if (data.areaUnit === 'acres') areaSqFt = data.landArea * 43560;
    if (data.areaUnit === 'ground') areaSqFt = data.landArea * 2400;
    if (data.areaUnit === 'cents') areaSqFt = data.landArea * 435.6;

    const newProperty: PropertyListing = {
      ...data,
      id: newId,
      state: 'Tamil Nadu',
      country: 'India',
      areaSqFt: Math.round(areaSqFt),
      mainImage: data.mainImage || (data.galleryImages && data.galleryImages[0]) || '',
      isComplete: Boolean(data.title && data.location && data.category && data.shortDescription),
      isDemo: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    adminProperties.unshift(newProperty);

    auditStore.log({
      action: 'PROPERTY_CREATED',
      entityType: 'property',
      entityId: newProperty.id,
      actorEmail: req.user?.email || 'unknown',
      actorRole: req.user?.role || 'admin',
      details: `Created property "${newProperty.title}" in ${newProperty.location} with status "${newProperty.status}".`,
    });

    return res.status(201).json({
      success: true,
      message: 'Property created successfully.',
      data: newProperty,
    });
  }
);

/**
 * 4. PUT /api/admin/estate/properties/:id
 * Edit existing property
 */
adminRouter.put(
  '/estate/properties/:id',
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const { id } = req.params;
    const index = adminProperties.findIndex((p) => p.id.toLowerCase() === id.toLowerCase());

    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: `Property "${id}" not found.`,
      });
    }

    const parseResult = PropertyPayloadSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed for updated property record.',
        issues: parseResult.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      });
    }

    const existing = adminProperties[index];
    const data = parseResult.data;

    let areaSqFt = data.landArea;
    if (data.areaUnit === 'acres') areaSqFt = data.landArea * 43560;
    if (data.areaUnit === 'ground') areaSqFt = data.landArea * 2400;
    if (data.areaUnit === 'cents') areaSqFt = data.landArea * 435.6;

    const updated: PropertyListing = {
      ...existing,
      ...data,
      id: existing.id, // Immutable ID
      areaSqFt: Math.round(areaSqFt),
      updatedAt: new Date().toISOString(),
    };

    adminProperties[index] = updated;

    auditStore.log({
      action: 'PROPERTY_UPDATED',
      entityType: 'property',
      entityId: updated.id,
      actorEmail: req.user?.email || 'unknown',
      actorRole: req.user?.role || 'admin',
      details: `Updated property "${updated.id}" (${updated.title}).`,
    });

    return res.status(200).json({
      success: true,
      message: 'Property updated successfully.',
      data: updated,
    });
  }
);

/**
 * 5. PATCH /api/admin/estate/properties/:id/status
 * Publish, unpublish (draft), or mark lifecycle (Sold/Rented/Leased)
 */
adminRouter.patch(
  '/estate/properties/:id/status',
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const { id } = req.params;
    const { status, lifecycleStatus } = req.body;

    const property = adminProperties.find((p) => p.id.toLowerCase() === id.toLowerCase());
    if (!property) {
      return res.status(404).json({
        success: false,
        error: `Property "${id}" not found.`,
      });
    }

    if (status && PROPERTY_PUBLISH_STATUSES.includes(status)) {
      property.status = status;
    }

    if (lifecycleStatus && PROPERTY_LIFECYCLE_STATUSES.includes(lifecycleStatus)) {
      property.lifecycleStatus = lifecycleStatus;
    }

    property.updatedAt = new Date().toISOString();

    auditStore.log({
      action: 'PROPERTY_STATUS_CHANGED',
      entityType: 'property',
      entityId: property.id,
      actorEmail: req.user?.email || 'unknown',
      actorRole: req.user?.role || 'admin',
      details: `Changed status to "${property.status}" (lifecycle: "${property.lifecycleStatus || 'Available'}").`,
    });

    return res.status(200).json({
      success: true,
      message: 'Property status updated.',
      data: property,
    });
  }
);

/**
 * 6. DELETE /api/admin/estate/properties/:id
 * Soft delete (archive) with confirmation
 */
adminRouter.delete(
  '/estate/properties/:id',
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const { id } = req.params;
    const property = adminProperties.find((p) => p.id.toLowerCase() === id.toLowerCase());

    if (!property) {
      return res.status(404).json({
        success: false,
        error: `Property "${id}" not found.`,
      });
    }

    // Soft delete by setting status to archived
    property.status = 'archived';
    property.updatedAt = new Date().toISOString();

    auditStore.log({
      action: 'PROPERTY_ARCHIVED',
      entityType: 'property',
      entityId: property.id,
      actorEmail: req.user?.email || 'unknown',
      actorRole: req.user?.role || 'admin',
      details: `Soft deleted / archived property "${property.id}".`,
    });

    return res.status(200).json({
      success: true,
      message: 'Property successfully archived.',
      data: property,
    });
  }
);

/**
 * 7. POST /api/admin/estate/upload-image
 * Validates image type/size/metadata and returns managed file record
 */
adminRouter.post(
  '/estate/upload-image',
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const { mimeType, sizeBytes, altText, fileName, url } = req.body;

    const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
    const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

    if (!mimeType || !ALLOWED_MIME_TYPES.includes(mimeType)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid file format. Only JPEG, PNG, and WebP images are permitted.',
      });
    }

    if (!sizeBytes || sizeBytes > MAX_SIZE_BYTES) {
      return res.status(400).json({
        success: false,
        error: 'File size exceeds maximum permitted limit of 5MB.',
      });
    }

    const imageMeta: PropertyImageMetadata = {
      id: `IMG-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      url: url || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
      sizeBytes,
      mimeType,
      altText: altText || fileName || 'ZIMO Estate verified land parcel photograph',
      isMain: false,
      order: 0,
    };

    return res.status(201).json({
      success: true,
      message: 'Image metadata validated and registered.',
      data: imageMeta,
    });
  }
);

/**
 * 8. GET /api/admin/estate/enquiries
 * View and search customer enquiries.
 * BUYER PII IS STRICTLY VISIBLE ONLY TO AUTHENTICATED ADMIN ROLES.
 */
adminRouter.get(
  '/estate/enquiries',
  requireRole(ESTATE_ADMIN_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const { search, status, location } = req.query;
    let enquiries = await enquiryStore.getAll();

    if (status && status !== 'All') {
      enquiries = enquiries.filter((e) => e.status === status);
    }

    if (location && location !== 'All') {
      enquiries = enquiries.filter((e) => e.propertyLocation === location);
    }

    if (search && String(search).trim() !== '') {
      const q = String(search).trim().toLowerCase();
      enquiries = enquiries.filter(
        (e) =>
          e.fullName.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.mobileNumber.includes(q) ||
          e.propertyId.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q)
      );
    }

    return res.status(200).json({
      success: true,
      data: enquiries,
    });
  }
);

/**
 * 9. PATCH /api/admin/estate/enquiries/:id/status
 * Update enquiry workflow status
 */
adminRouter.patch(
  '/estate/enquiries/:id/status',
  requireRole(ESTATE_ADMIN_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const { id } = req.params;
    const { status } = req.body;

    const ALLOWED_STATUSES = ['Received', 'Reviewed', 'Contacted', 'Closed'];
    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const enquiry = await enquiryStore.findById(id);
    if (!enquiry) {
      return res.status(404).json({
        success: false,
        error: `Enquiry "${id}" not found.`,
      });
    }

    enquiry.status = status;

    auditStore.log({
      action: 'ENQUIRY_STATUS_CHANGED',
      entityType: 'enquiry',
      entityId: enquiry.id,
      actorEmail: req.user?.email || 'unknown',
      actorRole: req.user?.role || 'admin',
      details: `Enquiry ${enquiry.id} for property ${enquiry.propertyId} marked as "${status}".`,
    });

    return res.status(200).json({
      success: true,
      message: `Enquiry marked as ${status}.`,
      data: enquiry,
    });
  }
);

/**
 * 10. GET /api/admin/audit-logs
 * Review system audit trails
 */
adminRouter.get(
  '/audit-logs',
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const { query, entityType } = req.query;
    const logs = auditStore.searchLogs(query ? String(query) : undefined, entityType ? String(entityType) : undefined);

    return res.status(200).json({
      success: true,
      data: logs,
    });
  }
);
