import { Router, Request, Response } from 'express';
import multer from 'multer';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { JobOpening, JobStatus } from '../types.js';
import { auditStore } from '../data/auditStore.js';
import { jobApplicationStore } from '../data/jobApplicationStore.js';
import { notificationService } from '../services/notificationService.js';
import {
  JobApplicationSchema,
  verifyResumeSignature,
} from '../validators/jobApplicationValidators.js';
import type { JobApplicationRecord } from '../types.js';

export const jobsRouter = Router();

// Private Job Application Resumes Directory (NOT served publicly)
const PRIVATE_JOB_RESUME_DIR = path.resolve(process.cwd(), 'server/storage/private/resumes/jobs');
if (!fs.existsSync(PRIVATE_JOB_RESUME_DIR)) {
  fs.mkdirSync(PRIVATE_JOB_RESUME_DIR, { recursive: true });
}

// Multer memory storage with 5MB ceiling
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
  },
});

// Sliding-window Rate Limiter (5 submissions per 15 minutes per IP)
interface JobRateLimitRecord {
  timestamps: number[];
}
const jobRateLimitMap = new Map<string, JobRateLimitRecord>();

export function resetJobApplicationRateLimits(): void {
  jobRateLimitMap.clear();
}

function jobApplicationRateLimiter(req: Request, res: Response, next: () => void): any {
  const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxRequests = 5;

  let record = jobRateLimitMap.get(ip);
  if (!record) {
    record = { timestamps: [] };
    jobRateLimitMap.set(ip, record);
  }

  // Filter timestamps within window
  record.timestamps = record.timestamps.filter((t) => now - t < windowMs);

  if (record.timestamps.length >= maxRequests) {
    return res.status(429).json({
      success: false,
      error: 'Too many job applications submitted from this IP address. Please try again after 15 minutes.',
    });
  }

  record.timestamps.push(now);
  next();
}

export const SERVER_DEMO_JOBS: JobOpening[] = [
  {
    id: 'DEMO-JOB-001',
    title: '[DEMO] Senior Real Estate Operations Specialist',
    company: 'ZIMO Estate',
    division: 'ZIMO Estate',
    department: 'Property Operations',
    location: 'Viluppuram, Tamil Nadu',
    workplaceType: 'On-site',
    employmentType: 'Full-time',
    type: 'Full-Time',
    requiredSkills: ['DTCP Verification', 'Patta Extraction', 'Client Negotiation', 'Tamil & English Fluency'],
    qualifications: [
      'Bachelor’s degree in Business, Commerce, Law, or Civil Engineering',
      'Valid two-wheeler license and vehicle for field visits in Viluppuram and Cuddalore districts',
    ],
    experience: '2-4 years',
    experienceLevel: '2-4 years',
    responsibilities: [
      'Conduct physical land and property boundary surveys strictly within Viluppuram, Panruti, and Cuddalore',
      'Liaise with revenue department and municipal offices for title extracts, Patta numbers, and DTCP layout approvals',
      'Coordinate on-ground site inspections for verified corporate, commercial, and residential buyers',
      'Maintain rigorous, tamper-proof documentation in the central property asset catalog',
    ],
    applicationDeadline: '2026-12-31',
    status: 'published',
    summary:
      '[DEMO OPENING] Lead on-ground property evaluations, Patta verifications, and client negotiations across Viluppuram, Panruti, and Cuddalore.',
    salary: '[Salary Disclosed Upon Mutual Fit / Owner to Confirm]',
    isDemo: true,
    postedAt: '2026-02-15',
    createdAt: '2026-02-15T09:00:00Z',
  },
  {
    id: 'DEMO-JOB-002',
    title: '[DEMO] Full-Stack Cloud & Systems Engineer',
    company: 'ZIMO Networks',
    division: 'ZIMO Networks',
    department: 'Engineering',
    location: 'Cuddalore, Tamil Nadu',
    workplaceType: 'Hybrid',
    employmentType: 'Full-time',
    type: 'Full-Time',
    requiredSkills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker', 'Linux Systems'],
    qualifications: [
      'B.E. / B.Tech / M.C.A. in Computer Science, Information Technology, or related discipline',
      'Demonstrated experience with production web applications and REST APIs',
    ],
    experience: '2-5 years',
    experienceLevel: '2-5 years',
    responsibilities: [
      'Architect and maintain high-performance web applications using React, Vite, and TypeScript',
      'Implement secure Express/Node.js microservices with sliding-window rate limiting and Zod validation',
      'Deploy containerized systems with automated CI/CD pipelines and health monitoring',
      'Participate in rigorous peer reviews and multi-viewport accessibility audits',
    ],
    applicationDeadline: '2026-12-31',
    status: 'published',
    summary:
      '[DEMO OPENING] Build resilient digital products, scalable web platforms, and automated cloud workflows for ZIMO Networks.',
    salary: '[Salary Disclosed Upon Mutual Fit / Owner to Confirm]',
    isDemo: true,
    postedAt: '2026-02-18',
    createdAt: '2026-02-18T10:30:00Z',
  },
  {
    id: 'DEMO-JOB-003',
    title: '[DEMO] Junior Land Survey & Research Intern',
    company: 'ZIMO Estate',
    division: 'ZIMO Estate',
    department: 'Market Research',
    location: 'Panruti, Tamil Nadu',
    workplaceType: 'On-site',
    employmentType: 'Internship',
    type: 'Internship',
    requiredSkills: ['Field Data Collection', 'Spreadsheet Analytics', 'Basic Tamil Documentation', 'Attention to Detail'],
    qualifications: [
      'Final year students or recent graduates in Civil Engineering, B.Com, BBA, or related fields',
      'Fluency in Tamil with basic English documentation skills',
    ],
    experience: 'Freshers / Students',
    experienceLevel: 'Freshers / Students',
    responsibilities: [
      'Assist senior surveyors in measuring road frontage and physical boundary pegs in Panruti and Cuddalore',
      'Compile historical guideline valuation datasets for corporate valuation models',
      'Assist in photographing and organizing verified catalog visual assets',
    ],
    applicationDeadline: '2026-12-31',
    status: 'published',
    summary:
      '[DEMO INTERNSHIP] 3-month paid internship focusing on field land survey verification, document digitization, and valuation analysis.',
    salary: '[Stipend Provided / Owner to Confirm]',
    isDemo: true,
    postedAt: '2026-02-20',
    createdAt: '2026-02-20T11:00:00Z',
  },
  {
    id: 'DEMO-JOB-004',
    title: '[DEMO] Frontend & UI/UX Engineering Intern',
    company: 'ZIMO Networks',
    division: 'ZIMO Networks',
    department: 'Engineering',
    location: 'Viluppuram, Tamil Nadu',
    workplaceType: 'Hybrid',
    employmentType: 'Internship',
    type: 'Internship',
    requiredSkills: ['HTML5 & CSS3', 'JavaScript / TypeScript Basics', 'Tailwind CSS', 'Figma Prototyping'],
    qualifications: [
      'Undergraduate or graduate students in Computer Science, IT, or Design disciplines',
      'Demonstrated portfolio or GitHub projects showing clean UI implementation',
    ],
    experience: 'Freshers / Students',
    experienceLevel: 'Freshers / Students',
    responsibilities: [
      'Implement accessible, responsive user interfaces following corporate design tokens',
      'Write automated end-to-end tests for viewport edge cases (320px to 1920px)',
      'Participate in sprint planning and daily standups with full-stack architects',
    ],
    applicationDeadline: '2026-12-31',
    status: 'published',
    summary:
      '[DEMO INTERNSHIP] 6-month software development internship supporting web portal enhancements, component libraries, and testing.',
    salary: '[Stipend Provided / Owner to Confirm]',
    isDemo: true,
    postedAt: '2026-02-22',
    createdAt: '2026-02-22T14:00:00Z',
  },
  // Test Case: EXPIRED DEADLINE - Must NEVER be returned by GET /api/jobs or accessed publicly
  {
    id: 'DEMO-JOB-EXPIRED-005',
    title: '[DEMO] Expired Legacy Administrative Role',
    company: 'ZIMO Groups',
    division: 'ZIMO Groups Corporate',
    department: 'Administration',
    location: 'Viluppuram, Tamil Nadu',
    workplaceType: 'On-site',
    employmentType: 'Full-time',
    type: 'Full-Time',
    requiredSkills: ['Office Administration'],
    qualifications: ['Bachelor degree'],
    experience: '1 year',
    responsibilities: ['General office clerical support'],
    applicationDeadline: '2025-01-01', // EXPIRED!
    status: 'published',
    summary: '[DEMO EXPIRED] Past deadline position that must be filtered out.',
    isDemo: true,
    postedAt: '2024-12-01',
    createdAt: '2024-12-01T08:00:00Z',
  },
  // Test Case: DRAFT STATUS - Must NEVER be returned publicly
  {
    id: 'DEMO-JOB-DRAFT-006',
    title: '[DEMO] Draft Telecommunications Lead',
    company: 'ZIMO Networks',
    division: 'ZIMO Networks',
    department: 'Engineering',
    location: 'Viluppuram, Tamil Nadu',
    workplaceType: 'On-site',
    employmentType: 'Full-time',
    type: 'Full-Time',
    requiredSkills: ['Fiber Splicing'],
    qualifications: ['Diploma'],
    experience: '3 years',
    responsibilities: ['Draft responsibilities'],
    applicationDeadline: '2026-12-31',
    status: 'draft', // DRAFT!
    summary: '[DEMO DRAFT] Unpublished draft role.',
    isDemo: true,
    postedAt: '2026-02-24',
    createdAt: '2026-02-24T08:00:00Z',
  },
  // Test Case: CLOSED STATUS - Must NEVER be returned publicly
  {
    id: 'DEMO-JOB-CLOSED-007',
    title: '[DEMO] Closed Marketing Assistant',
    company: 'ZIMO Groups',
    division: 'ZIMO Groups Corporate',
    department: 'Marketing',
    location: 'Panruti, Tamil Nadu',
    workplaceType: 'Hybrid',
    employmentType: 'Full-time',
    type: 'Full-Time',
    requiredSkills: ['Marketing'],
    qualifications: ['Degree'],
    experience: '1 year',
    responsibilities: ['Closed duties'],
    applicationDeadline: '2026-12-31',
    status: 'closed', // CLOSED!
    summary: '[DEMO CLOSED] Position filled and closed.',
    isDemo: true,
    postedAt: '2026-01-10',
    createdAt: '2026-01-10T08:00:00Z',
  },
];

let jobsRepository: JobOpening[] = [...SERVER_DEMO_JOBS];

export function resetJobsRepository(): void {
  jobsRepository = [...SERVER_DEMO_JOBS];
}

export function getAllJobsForAdmin(): JobOpening[] {
  return [...jobsRepository];
}

export function getJobByIdForAdmin(id: string): JobOpening | undefined {
  return jobsRepository.find((j) => j.id.toLowerCase() === id.toLowerCase());
}

export function createJob(data: Omit<JobOpening, 'id' | 'createdAt'>): JobOpening {
  const id = `JOB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
  const now = new Date().toISOString();
  const newJob: JobOpening = {
    ...data,
    id,
    postedAt: data.postedAt || now.split('T')[0],
    createdAt: now,
  };
  jobsRepository.unshift(newJob);
  return newJob;
}

export function updateJob(id: string, updates: Partial<JobOpening>): JobOpening | undefined {
  const index = jobsRepository.findIndex((j) => j.id.toLowerCase() === id.toLowerCase());
  if (index === -1) return undefined;
  const existing = jobsRepository[index];
  const updated: JobOpening = {
    ...existing,
    ...updates,
    id: existing.id,
  };
  jobsRepository[index] = updated;
  return updated;
}

export function updateJobStatus(id: string, status: JobStatus): JobOpening | undefined {
  return updateJob(id, { status });
}

/**
 * GET /api/jobs
 * Returns strictly published, non-expired job openings.
 */
jobsRouter.get('/jobs', (req: Request, res: Response): any => {
  const {
    search,
    department,
    employmentType,
    location,
    company,
    page = '1',
    limit = '10',
  } = req.query;

  const today = new Date().toISOString().split('T')[0];

  // 1. Strict public filter: ONLY published AND non-expired!
  let filtered = jobsRepository.filter((j) => {
    const isPublished = j.status === 'published';
    const isNotExpired = j.applicationDeadline >= today;
    return isPublished && isNotExpired;
  });

  // 2. Demo data toggle filter
  const enableDemo = process.env.ENABLE_DEMO_DATA !== 'false';
  if (!enableDemo) {
    filtered = filtered.filter((j) => !j.isDemo);
  }

  // 3. Search by title or required skills
  if (search && String(search).trim() !== '') {
    const query = String(search).trim().toLowerCase();
    filtered = filtered.filter(
      (j) =>
        j.title.toLowerCase().includes(query) ||
        j.department.toLowerCase().includes(query) ||
        j.summary.toLowerCase().includes(query) ||
        j.requiredSkills.some((s) => s.toLowerCase().includes(query))
    );
  }

  // 4. Department filter
  if (department && department !== 'All') {
    filtered = filtered.filter(
      (j) => j.department.toLowerCase() === String(department).toLowerCase()
    );
  }

  // 5. Employment Type filter
  if (employmentType && employmentType !== 'All') {
    filtered = filtered.filter(
      (j) => j.employmentType.toLowerCase() === String(employmentType).toLowerCase()
    );
  }

  // 6. Location filter
  if (location && location !== 'All') {
    const loc = String(location).toLowerCase();
    filtered = filtered.filter((j) => j.location.toLowerCase().includes(loc));
  }

  // 7. Company filter
  if (company && company !== 'All') {
    filtered = filtered.filter(
      (j) =>
        j.company.toLowerCase() === String(company).toLowerCase() ||
        (j.division && j.division.toLowerCase() === String(company).toLowerCase())
    );
  }

  // 8. Pagination
  const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(String(limit), 10) || 10));
  const total = filtered.length;
  const totalPages = Math.ceil(total / limitNum) || 1;
  const startIndex = (pageNum - 1) * limitNum;
  const paginated = filtered.slice(startIndex, startIndex + limitNum);

  return res.status(200).json({
    success: true,
    data: {
      jobs: paginated,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
    },
  });
});

/**
 * GET /api/jobs/:id
 * Fetches single job detail. Returns 404 if draft, closed, archived, or expired.
 */
jobsRouter.get('/jobs/:id', (req: Request, res: Response): any => {
  const { id } = req.params;
  const today = new Date().toISOString().split('T')[0];

  const job = jobsRepository.find((j) => j.id.toLowerCase() === id.toLowerCase());

  if (!job) {
    return res.status(404).json({
      success: false,
      error: `Job opening "${id}" was not found.`,
    });
  }

  if (job.status !== 'published') {
    return res.status(404).json({
      success: false,
      error: `Job opening "${id}" is not currently published.`,
    });
  }

  if (job.applicationDeadline < today) {
    return res.status(404).json({
      success: false,
      error: `The application deadline for job "${id}" has passed. Applications are no longer accepted.`,
    });
  }

  return res.status(200).json({
    success: true,
    data: job,
  });
});

/**
 * POST /api/jobs/:id/applications
 * Submits candidate job application with resume file upload, transactional persistence,
 * initial status history, and configurable email confirmation.
 */
jobsRouter.post(
  '/jobs/:id/applications',
  jobApplicationRateLimiter,
  (req: Request, res: Response, next: () => void) => {
    upload.single('resume')(req, res, (err: any) => {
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
    const { id } = req.params;
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const today = new Date().toISOString().split('T')[0];

    // 1. Honeypot check
    if (req.body.hp_website && String(req.body.hp_website).trim() !== '') {
      return res.status(400).json({
        success: false,
        error: 'Automated spam submission detected.',
      });
    }

    // 2. Validate Target Job exists and is open
    const job = jobsRepository.find((j) => j.id.toLowerCase() === id.toLowerCase());

    if (!job) {
      return res.status(404).json({
        success: false,
        error: `Target job opening "${id}" was not found.`,
      });
    }

    if (job.status !== 'published') {
      return res.status(400).json({
        success: false,
        error: `Position "${job.title}" is currently ${job.status}. Applications are no longer accepted.`,
      });
    }

    if (job.applicationDeadline < today) {
      return res.status(400).json({
        success: false,
        error: `The application deadline (${job.applicationDeadline}) has passed for this position. Applications are no longer accepted.`,
      });
    }

    // 3. Schema & Form Validation
    const parsedConsent =
      req.body.consent === true || req.body.consent === 'true' || req.body.consent === 'on';

    const validationResult = JobApplicationSchema.safeParse({
      jobId: job.id,
      fullName: req.body.fullName,
      email: req.body.email,
      mobile: req.body.mobile,
      education: req.body.education,
      experienceYears: req.body.experienceYears,
      skills: req.body.skills,
      currentLocation: req.body.currentLocation || undefined,
      noticePeriodDays: req.body.noticePeriodDays ? Number(req.body.noticePeriodDays) : undefined,
      portfolioUrl: req.body.portfolioUrl || undefined,
      coverLetter: req.body.coverLetter || undefined,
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

    // 4. Duplicate Prevention (Same email + same position)
    if (jobApplicationStore.isDuplicate(data.email, job.id)) {
      return res.status(409).json({
        success: false,
        error: `An application has already been submitted for "${job.title}" using this email address. Duplicate applications are not accepted.`,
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

    if (file.size > 5 * 1024 * 1024) {
      return res.status(413).json({
        success: false,
        error: 'Resume file size exceeds the 5MB maximum limit.',
      });
    }

    const signatureCheck = verifyResumeSignature(file.buffer, file.originalname);
    if (!signatureCheck.valid) {
      return res.status(400).json({
        success: false,
        error: signatureCheck.error || 'Invalid resume file format or corrupted content signature.',
      });
    }

    // 6. Save Resume to Private Disk with Randomized Filename
    const dotIdx = file.originalname.lastIndexOf('.');
    const ext = file.originalname.slice(dotIdx).toLowerCase();
    const randomStoredName = `${crypto.randomBytes(16).toString('hex')}${ext}`;
    const storedPath = path.join(PRIVATE_JOB_RESUME_DIR, randomStoredName);

    try {
      fs.writeFileSync(storedPath, file.buffer);
    } catch (saveErr) {
      console.error('[STORAGE ERROR] Failed to write resume to private store:', saveErr);
      return res.status(500).json({
        success: false,
        error: 'Internal storage error archiving candidate resume. Please try again.',
      });
    }

    // 7. Generate Reference Format: ZIMO-JOB-YYYY-XXXXXX AFTER saving
    const applicationRef = jobApplicationStore.generateReference();

    // 8. Assemble Record with Initial Status History Row
    const skillsList = data.skills
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const record: JobApplicationRecord = {
      id: applicationRef,
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      fullName: data.fullName,
      email: data.email,
      mobile: data.mobile,
      education: data.education,
      experienceYears: data.experienceYears,
      skills: skillsList,
      extraFields: {
        currentLocation: data.currentLocation || undefined,
        noticePeriodDays: data.noticePeriodDays || undefined,
        portfolioUrl: data.portfolioUrl || undefined,
        coverLetter: data.coverLetter || undefined,
      },
      resume: {
        originalName: file.originalname,
        storedFilename: randomStoredName,
        storedPath,
        mimeType: signatureCheck.detectedType || file.mimetype,
        sizeBytes: file.size,
        fileExtension: ext,
        contentSignatureValid: true,
      },
      consent: true,
      status: 'submitted',
      statusHistory: [
        {
          status: 'submitted',
          changedAt: new Date().toISOString(),
          changedBy: 'applicant',
          notes: 'Application received via careers portal with verified resume.',
        },
      ],
      emailNotificationStatus: 'pending',
      retentionPolicyDays: 180,
      retentionPurgeDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
      submittedAt: new Date().toISOString(),
      ipAddress: ip,
    };

    // 9. Transactional Save with Rollback on Storage Failure
    const saveResult = await jobApplicationStore.saveTransactional(record);
    if (!saveResult.success) {
      // Transaction rollback: remove written file from disk
      if (fs.existsSync(storedPath)) {
        try {
          fs.unlinkSync(storedPath);
        } catch (unlinkErr) {
          console.error('[ROLLBACK ERROR] Failed to delete resume after DB failure:', unlinkErr);
        }
      }
      return res.status(500).json({
        success: false,
        error: saveResult.error || 'Database persistence failed during application save.',
      });
    }

    // 10. Email Notification Service (Safe Dispatch: failure MUST keep the application)
    try {
      const notifResult = await notificationService.sendJobApplicationConfirmation({
        applicantEmail: data.email,
        applicationReference: applicationRef,
        jobTitle: job.title,
        company: job.company,
      });
      jobApplicationStore.updateNotificationStatus(
        applicationRef,
        notifResult.status,
        notifResult.error
      );
    } catch (mailErr: any) {
      console.warn(
        `[NOTIFICATION WARNING]: Failed to dispatch confirmation email for ${applicationRef}. Application preserved.`
      );
      jobApplicationStore.updateNotificationStatus(
        applicationRef,
        'failed',
        mailErr?.message || 'Email delivery failed'
      );
    }

    // 11. Audit Logging (Zero Candidate PII in logs!)
    auditStore.log({
      action: 'JOB_APPLICATION_RECEIVED',
      entityType: 'job_application',
      entityId: applicationRef,
      actorEmail: 'applicant@portal',
      actorRole: 'applicant',
      details: `Application received for position "${job.title}" (${job.id}). Reference: ${applicationRef}. Stored resume: ${randomStoredName}.`,
    });

    console.log(`[JOB APP LOGGED]: Reference ${applicationRef} saved for position "${job.title}" (${job.id})`);

    // 12. Return Success with Reference (Zero Candidate PII in response)
    return res.status(201).json({
      success: true,
      applicationReference: applicationRef,
      jobId: job.id,
      jobTitle: job.title,
      message:
        'Your job application has been successfully submitted and archived for recruitment evaluation.',
    });
  }
);

/**
 * GET /api/jobs/applications/:ref/status
 * Status tracking endpoint for candidate or HR reference check.
 */
jobsRouter.get('/jobs/applications/:ref/status', (req: Request, res: Response): any => {
  const { ref } = req.params;
  const app = jobApplicationStore.getApplicationByReference(ref);

  if (!app) {
    return res.status(404).json({
      success: false,
      error: `Job application reference "${ref}" was not found.`,
    });
  }

  // Return status without candidate personal contact data (PII protection)
  return res.status(200).json({
    success: true,
    data: {
      reference: app.id,
      jobId: app.jobId,
      jobTitle: app.jobTitle,
      company: app.company,
      status: app.status,
      statusHistory: app.statusHistory,
      submittedAt: app.submittedAt,
      emailNotificationStatus: app.emailNotificationStatus,
      retentionPolicyDays: app.retentionPolicyDays,
      retentionPurgeDate: app.retentionPurgeDate,
    },
  });
});

export default jobsRouter;

