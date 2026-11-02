import { Router, Response } from 'express';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';
import type { UserRole, JobStatus, InternshipAvailabilityStatus } from '../types.js';
import {
  HR_APPLICATION_STATUSES,
  JOB_COMPANIES,
  JOB_WORKPLACE_TYPES,
  EMPLOYMENT_TYPES,
  JOB_STATUSES,
  INTERNSHIP_WORK_MODES,
  INTERNSHIP_AVAILABILITY_STATUSES,
} from '../types.js';
import { hrStore } from '../data/hrStore.js';
import { auditStore } from '../data/auditStore.js';
import {
  requireAuth,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/authMiddleware.js';
import {
  getAllJobsForAdmin,
  getJobByIdForAdmin,
  createJob,
  updateJob,
  updateJobStatus,
} from './jobsRoutes.js';
import { internshipStore } from '../data/internshipStore.js';

export const hrRouter = Router();

// Apply requireAuth to all HR endpoints without exception
hrRouter.use(requireAuth);

const HR_READ_ROLES: UserRole[] = [
  'superadmin',
  'super_admin',
  'hr_admin',
  'hr_manager',
  'hr_viewer',
];

const HR_WRITE_ROLES: UserRole[] = [
  'superadmin',
  'super_admin',
  'hr_admin',
  'hr_manager',
];

/**
 * 1. GET /api/hr/overview
 * Recruitment metrics and high-level dashboard summaries
 */
hrRouter.get(
  '/overview',
  requireRole(HR_READ_ROLES),
  async (_req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
      const metrics = hrStore.getOverviewMetrics();
      return res.status(200).json({
        success: true,
        metrics,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'Unable to retrieve HR overview metrics.',
      });
    }
  }
);

/**
 * 2. GET /api/hr/applications
 * Query and paginate unified candidate applications
 */
hrRouter.get(
  '/applications',
  requireRole(HR_READ_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const { type, status, search, page, limit } = req.query;

    const result = hrStore.queryApplications({
      type: typeof type === 'string' ? type : undefined,
      status: typeof status === 'string' ? status : undefined,
      search: typeof search === 'string' ? search : undefined,
      page: typeof page === 'string' ? parseInt(page, 10) : 1,
      limit: typeof limit === 'string' ? parseInt(limit, 10) : 10,
    });

    // If hr_viewer, strip recruitment notes
    const isViewer = req.user?.role === 'hr_viewer';
    const sanitizedApplications = isViewer
      ? result.applications.map(({ notes, ...rest }) => rest)
      : result.applications;

    return res.status(200).json({
      success: true,
      ...result,
      applications: sanitizedApplications,
    });
  }
);

/**
 * 3. GET /api/hr/applications/:id
 * Retrieve full candidate application detail
 */
hrRouter.get(
  '/applications/:id',
  requireRole(HR_READ_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const id = req.params.id;
    const app = hrStore.getApplicationById(id);

    if (!app) {
      return res.status(404).json({
        success: false,
        error: `Application with reference '${id}' was not found.`,
      });
    }

    // Recruitment notes strictly omitted for hr_viewer
    if (req.user?.role === 'hr_viewer') {
      const { notes, ...sanitized } = app;
      return res.status(200).json({
        success: true,
        application: sanitized,
      });
    }

    return res.status(200).json({
      success: true,
      application: app,
    });
  }
);

/**
 * 4. GET /api/hr/applications/:id/resume
 * Authenticated resume download: streamed directly from private storage.
 * Never exposed via static public web paths.
 */
hrRouter.get(
  '/applications/:id/resume',
  requireRole(HR_READ_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const id = req.params.id;
    const app = hrStore.getApplicationById(id);

    if (!app || !app.resume) {
      return res.status(404).json({
        success: false,
        error: `Resume record for application '${id}' was not found.`,
      });
    }

    const filePath = path.resolve(app.resume.storedPath);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: 'Candidate resume document could not be located in secure storage.',
      });
    }

    // Audit log without candidate PII
    auditStore.log({
      action: 'HR_RESUME_DOWNLOADED',
      entityType: 'hr',
      entityId: app.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      details: `Candidate resume document streamed for application reference ${app.id}.`,
    });

    const safeFilename = app.resume.originalName.replace(/[^\w.-]/g, '_');
    res.setHeader('Content-Type', app.resume.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.setHeader('Cache-Control', 'private, no-cache, no-store, must-revalidate');

    const readStream = fs.createReadStream(filePath);
    return readStream.pipe(res);
  }
);

const UpdateStatusSchema = z.object({
  status: z.enum(HR_APPLICATION_STATUSES, {
    errorMap: () => ({
      message: `Status must be one of: ${HR_APPLICATION_STATUSES.join(', ')}`,
    }),
  }),
  notes: z.string().max(1000).optional(),
});

/**
 * 5. PATCH /api/hr/applications/:id/status
 * Transition candidate status with audit history
 */
hrRouter.patch(
  '/applications/:id/status',
  requireRole(HR_WRITE_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const id = req.params.id;
    const parsed = UpdateStatusSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status update request.',
        issues: parsed.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      });
    }

    const { status, notes } = parsed.data;
    const updated = hrStore.updateStatus(id, status, req.user!.email, notes);

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: `Application with reference '${id}' was not found.`,
      });
    }

    auditStore.log({
      action: 'HR_STATUS_CHANGED',
      entityType: 'hr',
      entityId: updated.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      details: `Application status transitioned to '${status}' for reference ${updated.id}.`,
    });

    return res.status(200).json({
      success: true,
      message: `Candidate application status successfully transitioned to ${status}.`,
      application: updated,
    });
  }
);

const AddNoteSchema = z.object({
  text: z.string().min(1, 'Note text is required').max(2000, 'Note cannot exceed 2000 characters'),
});

/**
 * 6. POST /api/hr/applications/:id/notes
 * Append internal recruitment evaluation notes
 */
hrRouter.post(
  '/applications/:id/notes',
  requireRole(HR_WRITE_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const id = req.params.id;
    const parsed = AddNoteSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: 'Invalid recruitment note format.',
        issues: parsed.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      });
    }

    const note = hrStore.addNote(id, parsed.data.text, req.user!.email, req.user!.role);

    if (!note) {
      return res.status(404).json({
        success: false,
        error: `Application with reference '${id}' was not found.`,
      });
    }

    auditStore.log({
      action: 'HR_NOTE_ADDED',
      entityType: 'hr',
      entityId: id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      details: `Internal recruitment note appended to application reference ${id}.`,
    });

    return res.status(201).json({
      success: true,
      message: 'Recruitment note recorded successfully.',
      note,
    });
  }
);

/**
 * 7. GET /api/hr/export-csv
 * Export authorized recruitment applications to RFC 4180 CSV
 */
hrRouter.get(
  '/export-csv',
  requireRole(HR_WRITE_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const { type, status } = req.query;

    const csvContent = hrStore.generateCsv({
      type: typeof type === 'string' ? type : undefined,
      status: typeof status === 'string' ? status : undefined,
    });

    auditStore.log({
      action: 'HR_DATA_EXPORTED',
      entityType: 'hr',
      entityId: 'ALL_APPLICATIONS',
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      details: `Recruitment applications data exported to CSV (filter: type=${type || 'all'}, status=${status || 'all'}).`,
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="zimo-recruitment-export-${Date.now()}.csv"`
    );
    res.setHeader('Cache-Control', 'private, no-cache, no-store, must-revalidate');

    return res.status(200).send(csvContent);
  }
);

/**
 * 7b. POST /api/hr/retention/purge
 * Execute candidate data retention purge for applications past their purge deadline
 */
hrRouter.post(
  '/retention/purge',
  requireRole(HR_WRITE_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    try {
      const result = await hrStore.purgeExpiredApplications();

      auditStore.log({
        action: 'RETENTION_PURGE_EXECUTED',
        entityType: 'hr',
        entityId: 'PURGE_BATCH',
        actorEmail: req.user!.email,
        actorRole: req.user!.role,
        details: `Retention policy purge executed. ${result.purgedCount} expired candidate application(s) sanitized.`,
      });

      return res.status(200).json({
        success: true,
        message: `Retention purge executed successfully. ${result.purgedCount} expired candidate record(s) sanitized.`,
        purgedCount: result.purgedCount,
        purgedIds: result.purgedIds,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: 'Retention purge failed to execute.',
      });
    }
  }
);

// ============================================================================
// Position Management: Job Openings Lifecycle
// ============================================================================

const JobMutationSchema = z.object({
  title: z.string().min(3, 'Job title must have at least 3 characters'),
  company: z.enum(JOB_COMPANIES),
  department: z.string().min(2, 'Department is required'),
  location: z.string().min(2, 'Location is required'),
  workplaceType: z.enum(JOB_WORKPLACE_TYPES),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  requiredSkills: z.array(z.string()).min(1, 'At least one required skill must be specified'),
  qualifications: z.array(z.string()).min(1, 'At least one qualification must be specified'),
  experience: z.string().min(1, 'Experience requirements are required'),
  responsibilities: z.array(z.string()).min(1, 'At least one responsibility must be specified'),
  applicationDeadline: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Deadline must be formatted as YYYY-MM-DD'),
  status: z.enum(JOB_STATUSES),
  summary: z.string().min(10, 'Summary must have at least 10 characters'),
  salary: z.string().optional(),
  isDemo: z.boolean().default(false),
});

/**
 * 8. GET /api/hr/jobs
 * List all job openings (drafts, published, closed, archived)
 */
hrRouter.get(
  '/jobs',
  requireRole(HR_READ_ROLES),
  async (_req: AuthenticatedRequest, res: Response): Promise<any> => {
    const jobs = getAllJobsForAdmin();
    return res.status(200).json({
      success: true,
      jobs,
      total: jobs.length,
    });
  }
);

/**
 * 9. POST /api/hr/jobs
 * Create job opening (draft or published)
 */
hrRouter.post(
  '/jobs',
  requireRole(HR_WRITE_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const parsed = JobMutationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: 'Invalid job parameters',
        issues: parsed.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      });
    }

    const created = createJob(parsed.data);

    auditStore.log({
      action: 'HR_JOB_CREATED',
      entityType: 'job_application',
      entityId: created.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      details: `Job opening created with status '${created.status}' (ID: ${created.id}).`,
    });

    return res.status(201).json({
      success: true,
      message: 'Job opening created successfully.',
      job: created,
    });
  }
);

/**
 * 10. PUT /api/hr/jobs/:id
 * Edit existing job opening
 */
hrRouter.put(
  '/jobs/:id',
  requireRole(HR_WRITE_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const id = req.params.id;
    const parsed = JobMutationSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: 'Invalid job updates',
        issues: parsed.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      });
    }

    const updated = updateJob(id, parsed.data);
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: `Job with ID '${id}' was not found.`,
      });
    }

    auditStore.log({
      action: 'HR_JOB_UPDATED',
      entityType: 'job_application',
      entityId: updated.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      details: `Job opening '${updated.id}' updated by HR.`,
    });

    return res.status(200).json({
      success: true,
      message: 'Job opening updated successfully.',
      job: updated,
    });
  }
);

/**
 * 11. PATCH /api/hr/jobs/:id/status
 * Publish, unpublish, close, or archive job
 */
hrRouter.patch(
  '/jobs/:id/status',
  requireRole(HR_WRITE_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const id = req.params.id;
    const StatusSchema = z.object({
      status: z.enum(JOB_STATUSES),
    });

    const parsed = StatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Must be one of: ${JOB_STATUSES.join(', ')}`,
      });
    }

    const updated = updateJobStatus(id, parsed.data.status);
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: `Job with ID '${id}' was not found.`,
      });
    }

    auditStore.log({
      action: 'HR_JOB_STATUS_CHANGED',
      entityType: 'job_application',
      entityId: updated.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      details: `Job opening '${updated.id}' status transitioned to '${parsed.data.status}'.`,
    });

    return res.status(200).json({
      success: true,
      message: `Job status transitioned to ${parsed.data.status}.`,
      job: updated,
    });
  }
);

// ============================================================================
// Position Management: Internships Lifecycle
// ============================================================================

const InternshipMutationSchema = z.object({
  title: z.string().min(3, 'Title must have at least 3 characters'),
  division: z.enum(['ZIMO Groups Corporate', 'ZIMO Estate', 'ZIMO Networks']),
  requiredSkills: z.array(z.string()).min(1, 'At least one required skill must be specified'),
  eligibility: z.array(z.string()).min(1, 'Eligibility criteria is required'),
  duration: z.string().min(2, 'Duration is required'),
  workMode: z.enum(INTERNSHIP_WORK_MODES),
  location: z.string().min(2, 'Location is required'),
  stipend: z.string().optional(),
  responsibilities: z.array(z.string()).min(1, 'Responsibilities are required'),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Deadline must be formatted as YYYY-MM-DD'),
  status: z.enum(INTERNSHIP_AVAILABILITY_STATUSES),
  summary: z.string().min(10, 'Summary must have at least 10 characters'),
  isDemo: z.boolean().default(false),
});

/**
 * 12. GET /api/hr/internships
 * List all internships (available, draft, closed, archived)
 */
hrRouter.get(
  '/internships',
  requireRole(HR_READ_ROLES),
  async (_req: AuthenticatedRequest, res: Response): Promise<any> => {
    const list = internshipStore.getAllInternshipsForAdmin();
    return res.status(200).json({
      success: true,
      internships: list,
      total: list.length,
    });
  }
);

/**
 * 13. POST /api/hr/internships
 * Create internship listing (draft or available)
 */
hrRouter.post(
  '/internships',
  requireRole(HR_WRITE_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const parsed = InternshipMutationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: 'Invalid internship parameters',
        issues: parsed.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      });
    }

    const created = internshipStore.createInternship(parsed.data);

    auditStore.log({
      action: 'HR_INTERNSHIP_CREATED',
      entityType: 'internship',
      entityId: created.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      details: `Internship position created with status '${created.status}' (ID: ${created.id}).`,
    });

    return res.status(201).json({
      success: true,
      message: 'Internship position created successfully.',
      internship: created,
    });
  }
);

/**
 * 14. PUT /api/hr/internships/:id
 * Edit existing internship position
 */
hrRouter.put(
  '/internships/:id',
  requireRole(HR_WRITE_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const id = req.params.id;
    const parsed = InternshipMutationSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: 'Invalid internship updates',
        issues: parsed.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      });
    }

    const updated = internshipStore.updateInternship(id, parsed.data);
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: `Internship with ID '${id}' was not found.`,
      });
    }

    auditStore.log({
      action: 'HR_INTERNSHIP_UPDATED',
      entityType: 'internship',
      entityId: updated.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      details: `Internship position '${updated.id}' updated by HR.`,
    });

    return res.status(200).json({
      success: true,
      message: 'Internship position updated successfully.',
      internship: updated,
    });
  }
);

/**
 * 15. PATCH /api/hr/internships/:id/status
 * Publish, unpublish, close, or archive internship
 */
hrRouter.patch(
  '/internships/:id/status',
  requireRole(HR_WRITE_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<any> => {
    const id = req.params.id;
    const StatusSchema = z.object({
      status: z.enum(INTERNSHIP_AVAILABILITY_STATUSES),
    });

    const parsed = StatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Must be one of: ${INTERNSHIP_AVAILABILITY_STATUSES.join(', ')}`,
      });
    }

    const updated = internshipStore.updateInternshipStatus(id, parsed.data.status);
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: `Internship with ID '${id}' was not found.`,
      });
    }

    auditStore.log({
      action: 'HR_INTERNSHIP_STATUS_CHANGED',
      entityType: 'internship',
      entityId: updated.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      details: `Internship position '${updated.id}' status transitioned to '${parsed.data.status}'.`,
    });

    return res.status(200).json({
      success: true,
      message: `Internship status transitioned to ${parsed.data.status}.`,
      internship: updated,
    });
  }
);

export default hrRouter;

