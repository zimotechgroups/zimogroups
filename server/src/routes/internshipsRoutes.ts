import { Router, Request, Response } from 'express';
import multer from 'multer';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { internshipStore } from '../data/internshipStore.js';
import { auditStore } from '../data/auditStore.js';
import { notificationService } from '../services/notificationService.js';
import {
  InternshipApplicationSchema,
  verifyResumeSignature,
} from '../validators/internshipValidators.js';
import type {
  InternshipApplicationRecord,
  InternshipApplicationStatus,
  INTERNSHIP_APPLICATION_STATUSES,
} from '../types.js';

export const internshipsRouter = Router();

// Private Resume Storage Directory (NOT served publicly)
const PRIVATE_RESUME_DIR = path.resolve(process.cwd(), 'server/storage/private/resumes');
if (!fs.existsSync(PRIVATE_RESUME_DIR)) {
  fs.mkdirSync(PRIVATE_RESUME_DIR, { recursive: true });
}

// Multer in-memory storage with 5MB ceiling
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
  },
});

// Sliding-window Rate Limiter (5 submissions per 15 minutes)
interface RateLimitRecord {
  timestamps: number[];
}
const rateLimitMap = new Map<string, RateLimitRecord>();

export function resetInternshipRateLimits(): void {
  rateLimitMap.clear();
}

function internshipRateLimiter(req: Request, res: Response, next: () => void): any {
  const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxRequests = 5;

  let record = rateLimitMap.get(ip);
  if (!record) {
    record = { timestamps: [] };
    rateLimitMap.set(ip, record);
  }

  // Filter timestamps within window
  record.timestamps = record.timestamps.filter((t) => now - t < windowMs);

  if (record.timestamps.length >= maxRequests) {
    return res.status(429).json({
      success: false,
      error: 'Too many internship applications submitted from this IP address. Please try again after 15 minutes.',
    });
  }

  record.timestamps.push(now);
  next();
}

/**
 * 1. GET /api/internships
 * Returns list of active, available internships (strict deadline and status enforcement)
 */
internshipsRouter.get('/internships', (req: Request, res: Response): any => {
  const { search, division, workMode, location, categoryType, page = '1', limit = '10' } = req.query;

  const listings = internshipStore.getInternships({
    search: search ? String(search) : undefined,
    division: division ? String(division) : undefined,
    workMode: workMode ? String(workMode) : undefined,
    location: location ? String(location) : undefined,
    categoryType: categoryType ? String(categoryType) : undefined,
  });

  const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(String(limit), 10) || 10));
  const total = listings.length;
  const totalPages = Math.ceil(total / limitNum) || 1;
  const startIndex = (pageNum - 1) * limitNum;
  const paginated = listings.slice(startIndex, startIndex + limitNum);

  return res.status(200).json({
    success: true,
    data: {
      internships: paginated,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
    },
  });
});

/**
 * 2. GET /api/internships/:id
 * Returns single internship detail. Returns 404 if draft, closed, or expired.
 */
internshipsRouter.get('/internships/:id', (req: Request, res: Response): any => {
  const { id } = req.params;
  const internship = internshipStore.getInternshipById(id);

  if (!internship) {
    return res.status(404).json({
      success: false,
      error: `Internship opening "${id}" was not found.`,
    });
  }

  const today = new Date().toISOString().split('T')[0];

  if (internship.status !== 'available') {
    return res.status(404).json({
      success: false,
      error: `Internship "${id}" is currently not available for applications (Status: ${internship.status}).`,
    });
  }

  if (internship.deadline < today) {
    return res.status(404).json({
      success: false,
      error: `The application deadline for internship "${id}" has passed (${internship.deadline}). Applications are no longer accepted.`,
    });
  }

  return res.status(200).json({
    success: true,
    data: internship,
  });
});

/**
 * 3. POST /api/internships/applications
 * Handles multipart application submission, file signature checks, duplicate prevention, and private storage
 */
internshipsRouter.post(
  '/internships/applications',
  internshipRateLimiter,
  (req: Request, res: Response, next) => {
    upload.single('resume')(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({
            success: false,
            error: 'Resume file size exceeds the 5MB maximum limit.',
          });
        }
        return res.status(400).json({
          success: false,
          error: `File upload error: ${err.message}`,
        });
      } else if (err) {
        return res.status(400).json({
          success: false,
          error: `Upload processing failure: ${err.message}`,
        });
      }
      next();
    });
  },
  async (req: Request, res: Response): Promise<any> => {
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';

    // 1. Honeypot Check
    if (req.body.hp_website && req.body.hp_website.trim() !== '') {
      return res.status(400).json({
        success: false,
        error: 'Automated spam submission detected.',
      });
    }

    // 2. Validate Target Internship exists and is open
    const internshipId = String(req.body.internshipId || '').trim();
    let internship = internshipStore.getInternshipById(internshipId);

    if (!internship && req.body.selectedTrack) {
      const trackQuery = String(req.body.selectedTrack).toLowerCase();
      const match = internshipStore.getAllInternshipsForAdmin().find(
        (i) => i.title.toLowerCase().includes(trackQuery) || i.id.toLowerCase() === trackQuery
      );
      if (match) internship = match;
    }

    if (!internship) {
      // Fallback to first available internship if track was provided or generic registration
      const availableList = internshipStore.getInternships();
      if (availableList.length > 0) {
        internship = availableList[0];
      } else {
        return res.status(404).json({
          success: false,
          error: `Target internship opening "${internshipId}" was not found.`,
        });
      }
    }

    const today = new Date().toISOString().split('T')[0];

    if (internship.status !== 'available') {
      return res.status(400).json({
        success: false,
        error: `Internship "${internship.title}" is marked as ${internship.status}. Applications are no longer accepted.`,
      });
    }

    if (internship.deadline < today) {
      return res.status(400).json({
        success: false,
        error: `The application deadline (${internship.deadline}) has passed for this internship.`,
      });
    }

    // 3. Schema & Form Validation
    const parsedConsent = req.body.consent === true || req.body.consent === 'true' || req.body.consent === 'on';
    const validationResult = InternshipApplicationSchema.safeParse({
      internshipId: internship.id,
      fullName: req.body.fullName,
      email: req.body.email,
      mobile: req.body.mobile,
      degree: req.body.degree,
      institution: req.body.institution,
      graduationYear: req.body.graduationYear,
      skills: req.body.skills,
      portfolioUrl: req.body.portfolioUrl || undefined,
      programType: req.body.programType || undefined,
      selectedTrack: req.body.selectedTrack || undefined,
      department: req.body.department || undefined,
      yearOfStudy: req.body.yearOfStudy || undefined,
      queries: req.body.queries || undefined,
      consent: parsedConsent,
      hp_website: req.body.hp_website,
    });

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        issues: validationResult.error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
    }

    const data = validationResult.data;

    // 4. Duplicate Prevention (Same email + same internship)
    if (internshipStore.isDuplicate(data.email, data.internshipId)) {
      return res.status(409).json({
        success: false,
        error: `An application has already been submitted for "${internship.title}" using email ${data.email}. Duplicate applications are not accepted.`,
      });
    }

    // 5. Resume File Upload Validation
    const file = req.file;
    if (!file) {
      return res.status(400).json({
        success: false,
        error: 'Resume document is required (.pdf, .doc, or .docx).',
      });
    }

    // Check size limit explicitly
    if (file.size > 5 * 1024 * 1024) {
      return res.status(413).json({
        success: false,
        error: 'Resume file size exceeds the 5MB maximum limit.',
      });
    }

    // File Type Check by Extension AND Content Signature (Magic Bytes)
    const signatureCheck = verifyResumeSignature(file.buffer, file.originalname);
    if (!signatureCheck.valid) {
      return res.status(400).json({
        success: false,
        error: signatureCheck.error || 'Invalid resume file format or corrupted content signature.',
      });
    }

    // 6. Save file to Private Storage with Randomized Filename
    const dotIdx = file.originalname.lastIndexOf('.');
    const ext = file.originalname.slice(dotIdx).toLowerCase();
    const randomStoredName = `${crypto.randomBytes(16).toString('hex')}${ext}`;
    const storedPath = path.join(PRIVATE_RESUME_DIR, randomStoredName);

    try {
      fs.writeFileSync(storedPath, file.buffer);
    } catch (saveErr) {
      console.error('[STORAGE ERROR] Failed to save resume to private store:', saveErr);
      return res.status(500).json({
        success: false,
        error: 'Internal storage error archiving application resume. Please try again.',
      });
    }

    // 7. Generate Application Reference AFTER Successful Save
    const applicationRef = `INT-APP-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    // 8. Construct & Persist Database Record with HR Workflow Initial Status ('submitted')
    const skillsArray = data.skills
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const calculatedFee =
      data.programType === 'paid_internship'
        ? 1299
        : data.programType === 'course'
        ? 899
        : internship.categoryType === 'course'
        ? 899
        : 0;

    const record: InternshipApplicationRecord = {
      id: applicationRef,
      internshipId: internship.id,
      internshipTitle: internship.title,
      division: internship.division,
      fullName: data.fullName,
      email: data.email,
      mobile: data.mobile,
      educationDetails: {
        degree: data.degree,
        institution: data.institution,
        graduationYear: data.graduationYear,
        department: data.department,
        yearOfStudy: data.yearOfStudy,
      },
      skills: skillsArray,
      portfolioUrl: data.portfolioUrl || undefined,
      programType: data.programType,
      selectedTrack: data.selectedTrack || internship.title,
      queries: data.queries,
      fee: calculatedFee,
      resume: {
        originalName: file.originalname,
        storedFilename: randomStoredName,
        storedPath, // private storage location
        mimeType: signatureCheck.detectedType || file.mimetype,
        sizeBytes: file.size,
        fileExtension: ext,
        contentSignatureValid: true,
      },
      consent: true,
      ipAddress: ip,
      status: 'submitted', // HR Workflow status
      statusHistory: [
        {
          status: 'submitted',
          changedAt: new Date().toISOString(),
          changedBy: 'Candidate Portal',
          note: 'Initial online application submitted with verified resume.',
        },
      ],
      submittedAt: new Date().toISOString(),
    };

    internshipStore.saveApplication(record);

    // 9. Operational Notification Dispatch (Safe Dispatch: failure MUST keep the application)
    try {
      await notificationService.sendNotification({
        event: 'new_internship_application',
        referenceId: applicationRef,
        recipientEmail: data.email,
        division: internship.division,
        metadata: {
          internshipId: internship.id,
          roleTitle: internship.title,
        },
      });
    } catch (notifErr: any) {
      console.warn(
        `[NOTIFICATION WARNING]: Failed to dispatch internship application notification for ${applicationRef}. Application preserved: ${notifErr.message}`
      );
    }

    // 10. Audit Logging
    auditStore.log({
      action: 'INTERNSHIP_APPLICATION_RECEIVED',
      entityType: 'system',
      entityId: applicationRef,
      actorEmail: data.email,
      actorRole: 'candidate',
      details: `Application received for internship "${internship.title}" (${internship.id}). Stored resume: ${randomStoredName}.`,
    });

    console.log(`[INTERNSHIP APP LOGGED]: Reference ${applicationRef} saved for ${data.fullName} -> ${internship.title}`);

    // 10. Privacy Compliant Response (Zero applicant PII returned publicly)
    return res.status(201).json({
      success: true,
      applicationReference: applicationRef,
      message: 'Your internship application has been successfully received and archived for HR evaluation.',
      data: {
        applicationReference: applicationRef,
        internshipId: internship.id,
        internshipTitle: internship.title,
        status: record.status,
        submittedAt: record.submittedAt,
      },
    });
  }
);

/**
 * 4. GET /api/internships/applications/:ref/status
 * Queries candidate application workflow status
 */
internshipsRouter.get('/internships/applications/:ref/status', (req: Request, res: Response): any => {
  const { ref } = req.params;
  const app = internshipStore.getApplicationById(ref);

  if (!app) {
    return res.status(404).json({
      success: false,
      error: `Application reference "${ref}" was not found.`,
    });
  }

  return res.status(200).json({
    success: true,
    data: {
      applicationReference: app.id,
      internshipId: app.internshipId,
      internshipTitle: app.internshipTitle,
      status: app.status,
      statusHistory: app.statusHistory,
      submittedAt: app.submittedAt,
    },
  });
});

/**
 * 5. PATCH /api/internships/applications/:ref/status
 * Updates HR workflow status ('submitted' | 'under_review' | 'shortlisted' | 'rejected' | 'accepted')
 */
internshipsRouter.patch('/internships/applications/:ref/status', (req: Request, res: Response): any => {
  const { ref } = req.params;
  const { status, note, changedBy } = req.body;

  const validStatuses: readonly InternshipApplicationStatus[] = [
    'submitted',
    'under_review',
    'shortlisted',
    'rejected',
    'accepted',
  ];

  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      error: `Invalid status "${status}". Allowed values: ${validStatuses.join(', ')}.`,
    });
  }

  const updated = internshipStore.updateApplicationStatus(
    ref,
    status as InternshipApplicationStatus,
    changedBy || 'HR Reviewer',
    note
  );

  if (!updated) {
    return res.status(404).json({
      success: false,
      error: `Application reference "${ref}" was not found.`,
    });
  }

  auditStore.log({
    action: 'INTERNSHIP_APPLICATION_STATUS_CHANGED',
    entityType: 'system',
    entityId: ref,
    actorEmail: changedBy || 'hr_admin',
    actorRole: 'hr_admin',
    details: `Application ${ref} status transitioned to ${status}. Note: ${note || 'None'}.`,
  });

  return res.status(200).json({
    success: true,
    message: `Application ${ref} status successfully updated to ${status}.`,
    data: {
      applicationReference: updated.id,
      status: updated.status,
      statusHistory: updated.statusHistory,
    },
  });
});

export default internshipsRouter;

