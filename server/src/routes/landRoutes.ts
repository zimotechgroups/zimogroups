import { Router, Request, Response } from 'express';
import { landStore } from '../data/landStore.js';
import { auditStore } from '../data/auditStore.js';
import {
  LandPlotCreateSchema,
  LandPlotUpdateSchema,
  LandEnquirySchema,
} from '../validators/landValidators.js';
import {
  requireAuth,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/authMiddleware.js';
import { enquiryRateLimiter, requestSizeLimit } from './propertiesRoutes.js';
import type { LandAvailabilityStatus, UserRole } from '../types.js';

export const landRouter = Router();

const ESTATE_ADMIN_ROLES: UserRole[] = [
  'superadmin',
  'super_admin',
  'estate_admin',
  'estate_manager',
];

// =========================================================================
// 1. PUBLIC ENDPOINTS (Available Plots Only)
// =========================================================================

/**
 * GET /api/estate/land-plots
 * Public available plots catalog.
 * STRICT ENFORCEMENT: Only plots with availabilityStatus === 'Available' are returned.
 */
landRouter.get('/estate/land-plots', (req: Request, res: Response): any => {
  try {
    const {
      search,
      layoutName,
      plotNumber,
      location,
      minArea,
      maxArea,
      minPrice,
      maxPrice,
      sort,
      page = '1',
      limit = '12',
    } = req.query;

    const result = landStore.getPublicPlots({
      search: search ? String(search) : undefined,
      layoutName: layoutName ? String(layoutName) : undefined,
      plotNumber: plotNumber ? String(plotNumber) : undefined,
      location: location ? String(location) : undefined,
      minArea: minArea ? Number(minArea) : undefined,
      maxArea: maxArea ? Number(maxArea) : undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      sort: sort as any,
      page: Number(page) || 1,
      limit: Number(limit) || 12,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    console.error('[PUBLIC LAND API ERROR]:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve available land plots.',
    });
  }
});

/**
 * GET /api/estate/land-plots/:id
 * Single public plot details.
 * STRICT ENFORCEMENT: Returns 404 if plot does not exist or is Sold / Pending / Unpublished.
 */
landRouter.get('/estate/land-plots/:id', (req: Request, res: Response): any => {
  const { id } = req.params;
  const plot = landStore.getPublicPlotById(id);

  if (!plot) {
    return res.status(404).json({
      success: false,
      error: `Land plot reference "${id}" was not found or is currently not available for purchase.`,
    });
  }

  return res.status(200).json({
    success: true,
    data: plot,
  });
});

/**
 * POST /api/estate/land-enquiries
 * Public plot enquiry submission.
 * STRICT ENFORCEMENT: Enquiries for SOLD plots are completely rejected!
 */
landRouter.post(
  '/estate/land-enquiries',
  requestSizeLimit(10240),
  enquiryRateLimiter,
  (req: Request, res: Response): any => {
    const parseResult = LandEnquirySchema.safeParse(req.body);

    if (!parseResult.success) {
      return res.status(400).json({
        success: false,
        error: 'Please verify your contact and plot details.',
        issues: parseResult.error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
    }

    const { hp_website, ...data } = parseResult.data;

    // Honeypot check
    if (hp_website && hp_website.trim() !== '') {
      return res.status(400).json({
        success: false,
        error: 'Submission rejected by security filters.',
      });
    }

    try {
      const saved = landStore.saveEnquiry(data, req.ip);

      return res.status(201).json({
        success: true,
        message: 'Your plot enquiry has been successfully registered. ZIMO Estate will contact you shortly.',
        enquiryId: saved.id,
        interestedLayout: saved.interestedLayout,
        interestedPlotNumber: saved.interestedPlotNumber,
        timestamp: saved.createdDate,
      });
    } catch (err: any) {
      return res.status(400).json({
        success: false,
        error: err.message || 'Unable to register plot enquiry.',
      });
    }
  }
);

// =========================================================================
// 2. ADMIN LAND MANAGEMENT ENDPOINTS (Authenticated & Role-Protected)
// =========================================================================

/**
 * GET /api/admin/estate/land-plots
 * Admin: List all plots across layouts with full status view
 */
landRouter.get(
  '/admin/estate/land-plots',
  requireAuth,
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const { search, layoutName, status, page = '1', limit = '20' } = req.query;

    const result = landStore.getAdminPlots({
      search: search ? String(search) : undefined,
      layoutName: layoutName ? String(layoutName) : undefined,
      status: status ? String(status) : undefined,
      page: Number(page) || 1,
      limit: Number(limit) || 20,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  }
);

/**
 * GET /api/admin/estate/land-plots/:id
 * Admin: Get complete plot by ID
 */
landRouter.get(
  '/admin/estate/land-plots/:id',
  requireAuth,
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const { id } = req.params;
    const plot = landStore.getAdminPlotById(id);

    if (!plot) {
      return res.status(404).json({
        success: false,
        error: `Land plot "${id}" not found.`,
      });
    }

    return res.status(200).json({
      success: true,
      data: plot,
    });
  }
);

/**
 * POST /api/admin/estate/land-plots
 * Admin: Add new land listing with duplicate prevention
 */
landRouter.post(
  '/admin/estate/land-plots',
  requireAuth,
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const parseResult = LandPlotCreateSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed for land plot listing.',
        issues: parseResult.error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
    }

    try {
      const created = landStore.createPlot(parseResult.data as any);

      auditStore.log({
        action: 'LAND_PLOT_CREATED',
        entityType: 'property',
        entityId: created.id,
        actorEmail: req.user?.email || 'admin',
        actorRole: req.user?.role || 'admin',
        details: `Created plot #${created.plotNumber} in layout "${created.layoutName}" with status "${created.availabilityStatus}".`,
      });

      return res.status(201).json({
        success: true,
        message: 'Land plot created successfully.',
        data: created,
      });
    } catch (err: any) {
      return res.status(400).json({
        success: false,
        error: err.message,
      });
    }
  }
);

/**
 * PUT /api/admin/estate/land-plots/:id
 * Admin: Edit land plot details
 */
landRouter.put(
  '/admin/estate/land-plots/:id',
  requireAuth,
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const { id } = req.params;
    const parseResult = LandPlotUpdateSchema.safeParse(req.body);

    if (!parseResult.success) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed for land plot update.',
        issues: parseResult.error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
    }

    try {
      const updated = landStore.updatePlot(id, parseResult.data as any);

      auditStore.log({
        action: 'LAND_PLOT_UPDATED',
        entityType: 'property',
        entityId: updated.id,
        actorEmail: req.user?.email || 'admin',
        actorRole: req.user?.role || 'admin',
        details: `Updated plot #${updated.plotNumber} in layout "${updated.layoutName}".`,
      });

      return res.status(200).json({
        success: true,
        message: 'Land plot updated successfully.',
        data: updated,
      });
    } catch (err: any) {
      return res.status(400).json({
        success: false,
        error: err.message,
      });
    }
  }
);

/**
 * PATCH /api/admin/estate/land-plots/:id/status
 * Admin: Update plot availability status (Available, Sold, Pending Verification, Unpublished)
 */
landRouter.patch(
  '/admin/estate/land-plots/:id/status',
  requireAuth,
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const { id } = req.params;
    const { status, verificationNotes } = req.body;

    const VALID_STATUSES: LandAvailabilityStatus[] = [
      'Available',
      'Sold',
      'Pending Verification',
      'Unpublished',
    ];

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Status must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    try {
      const updated = landStore.updatePlotStatus(id, status, verificationNotes);

      auditStore.log({
        action: 'LAND_PLOT_STATUS_CHANGED',
        entityType: 'property',
        entityId: updated.id,
        actorEmail: req.user?.email || 'admin',
        actorRole: req.user?.role || 'admin',
        details: `Changed plot #${updated.plotNumber} status to "${status}". Notes: ${verificationNotes || 'None'}`,
      });

      return res.status(200).json({
        success: true,
        message: `Plot status successfully updated to "${status}".`,
        data: updated,
      });
    } catch (err: any) {
      return res.status(400).json({
        success: false,
        error: err.message,
      });
    }
  }
);

/**
 * DELETE /api/admin/estate/land-plots/:id
 * Admin: Delete land listing
 */
landRouter.delete(
  '/admin/estate/land-plots/:id',
  requireAuth,
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const { id } = req.params;
    const deleted = landStore.deletePlot(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: `Land plot "${id}" not found.`,
      });
    }

    auditStore.log({
      action: 'LAND_PLOT_DELETED',
      entityType: 'property',
      entityId: id,
      actorEmail: req.user?.email || 'admin',
      actorRole: req.user?.role || 'admin',
      details: `Deleted land plot record "${id}".`,
    });

    return res.status(200).json({
      success: true,
      message: 'Land plot deleted successfully.',
    });
  }
);

/**
 * POST /api/admin/estate/land-plots/import
 * Admin: Batch import workflow from layout map schedule
 */
landRouter.post(
  '/admin/estate/land-plots/import',
  requireAuth,
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const { layoutName, items } = req.body;

    if (!layoutName || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please provide layoutName and an array of plot items.',
      });
    }

    try {
      const summary = landStore.importPlots(layoutName, items);

      auditStore.log({
        action: 'LAND_PLOTS_BATCH_IMPORTED',
        entityType: 'property',
        entityId: layoutName,
        actorEmail: req.user?.email || 'admin',
        actorRole: req.user?.role || 'admin',
        details: `Imported ${summary.importedCount} plots into layout "${layoutName}" (${summary.skippedCount} skipped).`,
      });

      return res.status(200).json({
        success: true,
        message: `Successfully processed layout schedule for ${layoutName}.`,
        data: summary,
      });
    } catch (err: any) {
      return res.status(400).json({
        success: false,
        error: err.message,
      });
    }
  }
);

/**
 * GET /api/admin/estate/land-analytics
 * Real database values for Dashboard Analytics & Charts
 */
landRouter.get(
  '/admin/estate/land-analytics',
  requireAuth,
  requireRole(ESTATE_ADMIN_ROLES),
  (_req: AuthenticatedRequest, res: Response): any => {
    try {
      const analytics = landStore.getAnalytics();
      return res.status(200).json({
        success: true,
        data: analytics,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'Failed to generate land analytics.',
      });
    }
  }
);

/**
 * GET /api/admin/estate/land-enquiries
 * Admin view for plot customer enquiries
 */
landRouter.get(
  '/admin/estate/land-enquiries',
  requireAuth,
  requireRole(ESTATE_ADMIN_ROLES),
  (req: AuthenticatedRequest, res: Response): any => {
    const { search, status, layout } = req.query;
    const enquiries = landStore.getEnquiries({
      search: search ? String(search) : undefined,
      status: status ? String(status) : undefined,
      layout: layout ? String(layout) : undefined,
    });

    return res.status(200).json({
      success: true,
      data: enquiries,
    });
  }
);

export default landRouter;

