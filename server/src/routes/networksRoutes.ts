import { Router, Request, Response, NextFunction } from 'express';
import { ProjectEnquirySchema } from '../validators/projectEnquiryValidator.js';
import { projectEnquiryStore } from '../data/projectEnquiryStore.js';
import { auditStore } from '../data/auditStore.js';
import { notificationService } from '../services/notificationService.js';

export const networksRouter = Router();

// In-Memory Rate Limiting: 5 submissions per 15 minutes per IP
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_ENQUIRIES_PER_WINDOW = 5;
const projectRateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function resetProjectRateLimits(): void {
  projectRateLimitMap.clear();
}

export function projectEnquiryRateLimiter(req: Request, res: Response, next: NextFunction): any {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = projectRateLimitMap.get(clientIp);

  if (!entry || now > entry.resetAt) {
    projectRateLimitMap.set(clientIp, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return next();
  }

  if (entry.count >= MAX_ENQUIRIES_PER_WINDOW) {
    return res.status(429).json({
      success: false,
      error: 'Too many project enquiry submissions from this IP address. Please wait before submitting another enquiry.',
      retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
    });
  }

  entry.count += 1;
  return next();
}

export function projectRequestSizeLimit(maxBytes = 10240) {
  return (req: Request, res: Response, next: NextFunction): any => {
    const contentLength = Number(req.headers['content-length'] || 0);
    if (contentLength > maxBytes) {
      return res.status(413).json({
        success: false,
        error: 'Payload Too Large: Project enquiry exceeds maximum allowed size of 10KB.',
      });
    }
    next();
  };
}

/**
 * POST /api/project-enquiries
 * Validates, rate-limits, and persists ZIMO Networks project inquiries.
 */
export async function handlePostProjectEnquiry(req: Request, res: Response): Promise<any> {
  const parseResult = ProjectEnquirySchema.safeParse(req.body);

  if (!parseResult.success) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed for project enquiry.',
      issues: parseResult.error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  const { fullName, email, organization, serviceOfInterest, projectDescription, consent, hp_website } =
    parseResult.data;

  // Honeypot spam check
  if (hp_website && hp_website.trim() !== '') {
    return res.status(400).json({
      success: false,
      error: 'Automated spam submission detected.',
    });
  }

  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';

  try {
    // Save to repository before reporting success
    const savedRecord = await projectEnquiryStore.saveProjectEnquiry({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      organization: organization?.trim() || undefined,
      serviceOfInterest,
      projectDescription: projectDescription.trim(),
      consent,
      ipAddress: clientIp,
    });

    // Record audit event
    auditStore.log({
      action: 'PROJECT_ENQUIRY_RECEIVED',
      entityType: 'project_enquiry',
      entityId: savedRecord.id,
      actorEmail: savedRecord.email,
      actorRole: 'prospective_client',
      details: `Project enquiry received for proposed service: "${serviceOfInterest}". Client: ${savedRecord.fullName}.`,
    });

    // Operational notification dispatch (failure MUST preserve the enquiry)
    try {
      await notificationService.sendNotification({
        event: 'new_project_enquiry',
        referenceId: savedRecord.id,
        division: 'ZIMO Networks',
        metadata: {
          serviceCategory: savedRecord.serviceOfInterest,
        },
      });
    } catch (notifErr: any) {
      console.warn(
        `[NOTIFICATION WARNING]: Failed to dispatch project enquiry notification for ${savedRecord.id}. Enquiry preserved: ${notifErr.message}`
      );
    }

    // Success response: zero customer PII echoed back
    return res.status(201).json({
      success: true,
      enquiryId: savedRecord.id,
      message:
        'Your project enquiry has been successfully registered. The ZIMO Networks technical scoping desk will review your requirements.',
      data: {
        enquiryId: savedRecord.id,
        message:
          'Your project enquiry has been successfully registered. The ZIMO Networks technical scoping desk will review your requirements.',
        createdAt: savedRecord.createdAt,
      },
      createdAt: savedRecord.createdAt,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Database communication failure';
    console.error('[PROJECT ENQUIRY ERROR]:', message);
    return res.status(500).json({
      success: false,
      error: 'Unable to register project enquiry due to a server error. Please try again later.',
    });
  }
}

// Mount handler
networksRouter.post(
  '/project-enquiries',
  projectRequestSizeLimit(10240),
  projectEnquiryRateLimiter,
  handlePostProjectEnquiry
);

export default networksRouter;
