import { Router, Request, Response } from 'express';
import { PropertyEnquirySchema, ALLOWED_ESTATE_LOCATIONS } from '../validators/estateValidators.js';
import { CareerApplicationSchema } from '../validators/careerValidators.js';
import { ContactMessageSchema } from '../validators/contactValidators.js';
import { handleGetProperties, handleGetPropertyById, handlePostPropertyEnquiry, enquiryRateLimiter, requestSizeLimit } from './propertiesRoutes.js';
import { authRouter } from './authRoutes.js';
import { adminRouter } from './adminRoutes.js';
import { networksRouter } from './networksRoutes.js';
import { jobsRouter } from './jobsRoutes.js';
import { internshipsRouter } from './internshipsRoutes.js';
import { hrRouter } from './hrRoutes.js';
import { landRouter } from './landRoutes.js';

import { sanitizeObject } from '../utils/sanitize.js';
import { contactStore } from '../data/contactStore.js';
import { notificationService } from '../services/notificationService.js';

export const apiRouter = Router();

// Mount Sub-Routers
apiRouter.use('/auth', authRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/hr', hrRouter);
apiRouter.use('/', networksRouter);
apiRouter.use('/', jobsRouter);
apiRouter.use('/', internshipsRouter);
apiRouter.use('/', landRouter);

// Health Check Endpoint
apiRouter.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    service: 'ZIMO Groups API Service',
    estateServiceJurisdiction: ALLOWED_ESTATE_LOCATIONS,
    state: 'Tamil Nadu',
    country: 'India',
    timestamp: new Date().toISOString(),
  });
});

// Property Listings Endpoints
apiRouter.get('/properties', handleGetProperties);
apiRouter.get('/properties/:id', handleGetPropertyById);

// Phase 5 Property Enquiry Endpoint with Rate Limiting & Size Protection
apiRouter.post(
  '/property-enquiries',
  requestSizeLimit(10240), // 10KB payload limit
  enquiryRateLimiter, // 5 requests / 15 mins
  handlePostPropertyEnquiry
);

// ZIMO Estate Enquiry Endpoint (Rate limited and size bounded)
apiRouter.post(
  '/estate/enquiries',
  requestSizeLimit(10240),
  enquiryRateLimiter,
  (req: Request, res: Response): any => {
    const sanitizedBody = sanitizeObject(req.body);
    const result = PropertyEnquirySchema.safeParse(sanitizedBody);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        issues: result.error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
    }

    // Masked audit logging (No raw contact numbers or sensitive data in operational logs)
    console.log('[ESTATE ENQUIRY LOGGED]:', {
      fullName: result.data.fullName,
      targetLocation: result.data.targetLocation,
      interestedCategory: result.data.interestedCategory,
      interestedTransactionType: result.data.interestedTransactionType,
      receivedAt: new Date().toISOString(),
    });

    return res.status(201).json({
      success: true,
      message: 'Enquiry successfully logged. ZIMO Estate will contact you shortly.',
      data: {
        ...result.data,
        enquiryId: `ENQ-${Date.now()}`,
        receivedAt: new Date().toISOString(),
      },
    });
  }
);

// Careers Application Endpoint (Rate limited and size bounded)
apiRouter.post(
  '/careers/applications',
  requestSizeLimit(10240),
  enquiryRateLimiter,
  (req: Request, res: Response): any => {
    const sanitizedBody = sanitizeObject(req.body);
    const result = CareerApplicationSchema.safeParse(sanitizedBody);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        issues: result.error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
    }

    // Safe sanitized logging
    console.log('[CAREER APPLICATION LOGGED]:', {
      jobId: result.data.jobId,
      jobTitle: result.data.jobTitle,
      division: result.data.division,
      receivedAt: new Date().toISOString(),
    });

    return res.status(201).json({
      success: true,
      message: 'Application received by ZIMO Groups Human Resources.',
      data: {
        ...result.data,
        applicationId: `APP-${Date.now()}`,
        receivedAt: new Date().toISOString(),
      },
    });
  }
);

// Contact Endpoint (Rate limited, size bounded, DB saved first, and notification dispatched)
apiRouter.post(
  '/contact',
  requestSizeLimit(10240),
  enquiryRateLimiter,
  async (req: Request, res: Response): Promise<any> => {
    const sanitizedBody = sanitizeObject(req.body);
    const result = ContactMessageSchema.safeParse(sanitizedBody);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        issues: result.error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
    }

    try {
      // 1. Save to contact repository FIRST before reporting success
      const saved = await contactStore.saveContactMessage({
        fullName: result.data.fullName,
        email: result.data.email,
        phone: result.data.phone || 'Not provided',
        subject: result.data.subject,
        divisionInterest: result.data.divisionInterest || 'General',
        message: result.data.message,
        consent: result.data.consent,
        ipAddress: req.ip || (req.socket?.remoteAddress as string) || 'unknown',
      });

      // 2. Dispatch operational notification (Safe dispatch: failure MUST keep the inquiry)
      let notifResult: { status: 'sent' | 'failed' | 'disabled'; success: boolean } = {
        status: 'disabled',
        success: false,
      };
      try {
        notifResult = await notificationService.sendNotification({
          event: 'new_contact_enquiry',
          referenceId: saved.id,
          division: saved.divisionInterest,
          metadata: {
            subject: saved.subject,
          },
        });
        await contactStore.updateNotificationStatus(saved.id, notifResult.status);
      } catch (mailErr: any) {
        console.warn(
          `[NOTIFICATION WARNING]: Failed to dispatch notification for ${saved.id}. Submission preserved: ${mailErr.message}`
        );
        await contactStore.updateNotificationStatus(saved.id, 'failed');
        notifResult = { status: 'failed', success: false };
      }

      // Safe sanitized logging
      console.log('[CONTACT MESSAGE LOGGED]:', {
        id: saved.id,
        subject: saved.subject,
        divisionInterest: saved.divisionInterest,
        notificationStatus: notifResult.status,
        receivedAt: saved.createdAt,
      });

      return res.status(201).json({
        success: true,
        reference: saved.id,
        message: 'Message delivered to ZIMO Groups Corporate Secretariat.',
        notificationStatus: notifResult.status,
        data: {
          ...result.data,
          ticketId: saved.id,
          reference: saved.id,
          receivedAt: saved.createdAt,
          status: saved.status,
        },
      });
    } catch (dbErr: any) {
      console.error('[CONTACT REPOSITORY ERROR]:', dbErr);
      return res.status(500).json({
        success: false,
        error: 'An internal error occurred while saving your inquiry. Please retry shortly.',
      });
    }
  }
);

