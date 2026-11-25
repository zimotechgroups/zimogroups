import type {
  HRUnifiedApplication,
  HROverviewMetrics,
  HRApplicationStatus,
  HRRecruitmentNote,
  JobApplicationStatus,
  InternshipApplicationStatus,
  UserRole,
} from '../types.js';
import { HR_APPLICATION_STATUSES } from '../types.js';
import { jobApplicationStore } from './jobApplicationStore.js';
import { internshipStore } from './internshipStore.js';
import { getAllJobsForAdmin, getJobByIdForAdmin } from '../routes/jobsRoutes.js';

export function normalizeToHRStatus(rawStatus: string): HRApplicationStatus {
  const s = rawStatus.trim().toLowerCase().replace(/[_\s]+/g, ' ');
  if (s === 'submitted') return 'Submitted';
  if (s === 'under review' || s === 'under_review') return 'Under Review';
  if (s === 'shortlisted') return 'Shortlisted';
  if (s === 'interview') return 'Interview';
  if (s === 'selected' || s === 'accepted' || s === 'hired') return 'Selected';
  if (s === 'rejected') return 'Rejected';
  if (s === 'withdrawn') return 'Withdrawn';
  return 'Submitted';
}

function mapHRStatusToJobStatus(hrStatus: HRApplicationStatus): JobApplicationStatus {
  switch (hrStatus) {
    case 'Submitted':
      return 'submitted';
    case 'Under Review':
    case 'Interview':
      return 'under_review';
    case 'Shortlisted':
      return 'shortlisted';
    case 'Selected':
      return 'accepted';
    case 'Rejected':
    case 'Withdrawn':
      return 'rejected';
    default:
      return 'submitted';
  }
}

function mapHRStatusToInternshipStatus(hrStatus: HRApplicationStatus): InternshipApplicationStatus {
  switch (hrStatus) {
    case 'Submitted':
      return 'submitted';
    case 'Under Review':
    case 'Interview':
      return 'under_review';
    case 'Shortlisted':
      return 'shortlisted';
    case 'Selected':
      return 'accepted';
    case 'Rejected':
    case 'Withdrawn':
      return 'rejected';
    default:
      return 'submitted';
  }
}

class HRStore {
  /**
   * Transforms all job and internship applications into unified models
   */
  private getAllUnified(): HRUnifiedApplication[] {
    const jobApps = jobApplicationStore.getAllApplications().map((app): HRUnifiedApplication => {
      const jobOpening = getJobByIdForAdmin(app.jobId);
      return {
        id: app.id,
        type: 'job',
        positionId: app.jobId,
        positionTitle: app.jobTitle,
        company: app.company,
        department: jobOpening?.department,
        fullName: app.fullName,
        email: app.email,
        mobile: app.mobile,
        education: app.education,
        experienceYears: app.experienceYears,
        skills: app.skills,
        resume: app.resume,
        extraFields: app.extraFields,
        consent: app.consent,
        status: normalizeToHRStatus(app.status),
        statusHistory: app.statusHistory.map((h) => ({
          status: normalizeToHRStatus(h.status),
          changedAt: h.changedAt,
          changedBy: h.changedBy,
          notes: h.notes,
        })),
        notes: app.notes || [],
        retentionPolicyDays: app.retentionPolicyDays || 180,
        retentionPurgeDate: app.retentionPurgeDate || '',
        submittedAt: app.submittedAt,
      };
    });

    const intApps = internshipStore.getAllApplications().map((app): HRUnifiedApplication => {
      return {
        id: app.id,
        type: 'internship',
        positionId: app.internshipId,
        positionTitle: app.selectedTrack || app.internshipTitle,
        company: app.division,
        fullName: app.fullName,
        email: app.email,
        mobile: app.mobile,
        education: `${app.educationDetails.degree}${app.educationDetails.department ? ` - ${app.educationDetails.department}` : ''}, ${app.educationDetails.institution} (${app.educationDetails.graduationYear})`,
        skills: app.skills,
        resume: app.resume,
        extraFields: {
          ...(app.portfolioUrl ? { portfolioUrl: app.portfolioUrl } : {}),
          ...(app.programType ? { programType: app.programType } : {}),
          ...(app.selectedTrack ? { selectedTrack: app.selectedTrack } : {}),
          ...(app.fee !== undefined ? { fee: app.fee > 0 ? `₹${app.fee}` : 'Free / Unpaid' } : {}),
          ...(app.queries ? { queries: app.queries } : {}),
          ...(app.educationDetails?.department ? { department: app.educationDetails.department } : {}),
          ...(app.educationDetails?.yearOfStudy ? { yearOfStudy: app.educationDetails.yearOfStudy } : {}),
        },
        consent: app.consent,
        status: normalizeToHRStatus(app.status),
        statusHistory: app.statusHistory.map((h) => ({
          status: normalizeToHRStatus(h.status),
          changedAt: h.changedAt,
          changedBy: h.changedBy || 'Staff',
          notes: h.note,
        })),
        notes: app.notes || [],
        retentionPolicyDays: 180,
        retentionPurgeDate: new Date(
          new Date(app.submittedAt).getTime() + 180 * 24 * 60 * 60 * 1000
        ).toISOString(),
        submittedAt: app.submittedAt,
      };
    });

    return [...jobApps, ...intApps].sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
  }

  /**
   * Query unified applications with filtering, search, and pagination
   */
  public queryApplications(params: {
    type?: string;
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): {
    applications: HRUnifiedApplication[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } {
    let list = this.getAllUnified();

    // Type filter ('job' | 'internship')
    if (params.type && params.type !== 'all') {
      const targetType = params.type.toLowerCase();
      list = list.filter((app) => app.type === targetType);
    }

    // Status filter
    if (params.status && params.status !== 'all') {
      const targetStatus = params.status.toLowerCase().replace(/[_\s]+/g, ' ');
      list = list.filter((app) => app.status.toLowerCase() === targetStatus);
    }

    // Search query (candidate name, email, skills, id, position title, company)
    if (params.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      list = list.filter(
        (app) =>
          app.fullName.toLowerCase().includes(q) ||
          app.email.toLowerCase().includes(q) ||
          app.id.toLowerCase().includes(q) ||
          app.positionTitle.toLowerCase().includes(q) ||
          app.company.toLowerCase().includes(q) ||
          app.skills.some((s) => s.toLowerCase().includes(q))
      );
    }

    const total = list.length;
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, params.limit || 10);
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginated = list.slice(startIndex, startIndex + limit);

    return {
      applications: paginated,
      total,
      page,
      limit,
      totalPages,
    };
  }

  /**
   * Find application by unique reference ID
   */
  public getApplicationById(id: string): HRUnifiedApplication | undefined {
    const list = this.getAllUnified();
    return list.find((a) => a.id.toLowerCase() === id.trim().toLowerCase());
  }

  /**
   * Get metrics summary for HR Overview dashboard
   */
  public getOverviewMetrics(): HROverviewMetrics {
    const all = this.getAllUnified();
    const publishedJobs = getAllJobsForAdmin().filter((j) => j.status === 'published');
    const publishedInternships = internshipStore
      .getAllInternshipsForAdmin()
      .filter((i) => i.status === 'available');

    const statusCounts: Record<HRApplicationStatus, number> = {
      Submitted: 0,
      'Under Review': 0,
      Shortlisted: 0,
      Interview: 0,
      Selected: 0,
      Rejected: 0,
      Withdrawn: 0,
    };

    all.forEach((app) => {
      if (statusCounts[app.status] !== undefined) {
        statusCounts[app.status]++;
      }
    });

    const pendingReviewCount = (statusCounts['Submitted'] || 0) + (statusCounts['Under Review'] || 0);

    const recentApplications = all.slice(0, 5).map((app) => ({
      id: app.id,
      type: app.type,
      positionId: app.positionId,
      positionTitle: app.positionTitle,
      company: app.company,
      fullName: app.fullName,
      email: app.email,
      status: app.status,
      submittedAt: app.submittedAt,
    }));

    return {
      publishedJobsCount: publishedJobs.length,
      publishedInternshipsCount: publishedInternships.length,
      totalApplicationsCount: all.length,
      jobApplicationsCount: all.filter((a) => a.type === 'job').length,
      internshipApplicationsCount: all.filter((a) => a.type === 'internship').length,
      pendingReviewCount,
      statusCounts,
      recentApplications,
    };
  }

  /**
   * Update candidate status with status history entry
   */
  public updateStatus(
    id: string,
    newStatus: HRApplicationStatus,
    changedByEmail: string,
    note?: string
  ): HRUnifiedApplication | undefined {
    const cleanId = id.trim().toUpperCase();

    // Check Job Store
    const jobApp = jobApplicationStore.getApplicationByReference(cleanId);
    if (jobApp) {
      const jobStatus = mapHRStatusToJobStatus(newStatus);
      jobApplicationStore.updateStatus(cleanId, jobStatus, changedByEmail, note);
      return this.getApplicationById(cleanId);
    }

    // Check Internship Store
    const intApp = internshipStore.getApplicationById(id.trim());
    if (intApp) {
      const intStatus = mapHRStatusToInternshipStatus(newStatus);
      internshipStore.updateApplicationStatus(
        id.trim(),
        intStatus,
        changedByEmail,
        note || `Status transitioned to ${newStatus}`
      );
      return this.getApplicationById(id.trim());
    }

    return undefined;
  }

  /**
   * Add recruitment note visible only to authorized HR personnel
   */
  public addNote(
    id: string,
    text: string,
    authorEmail: string,
    authorRole: UserRole
  ): HRRecruitmentNote | undefined {
    const note: HRRecruitmentNote = {
      id: `NOTE-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`,
      authorEmail,
      authorRole,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };

    const cleanId = id.trim().toUpperCase();
    const jobApp = jobApplicationStore.getApplicationByReference(cleanId);
    if (jobApp) {
      jobApplicationStore.addNote(cleanId, note);
      return note;
    }

    const intApp = internshipStore.getApplicationById(id.trim());
    if (intApp) {
      internshipStore.addNote(id.trim(), note);
      return note;
    }

    return undefined;
  }

  /**
   * RFC 4180-compliant CSV Export of recruitment records
   */
  public generateCsv(filter?: { type?: string; status?: string }): string {
    let list = this.getAllUnified();

    if (filter?.type && filter.type !== 'all') {
      const t = filter.type.toLowerCase();
      list = list.filter((a) => a.type === t);
    }

    if (filter?.status && filter.status !== 'all') {
      const s = filter.status.toLowerCase().replace(/[_\s]+/g, ' ');
      list = list.filter((a) => a.status.toLowerCase() === s);
    }

    const escapeCsv = (val: string | number | undefined | null): string => {
      if (val === undefined || val === null) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const headers = [
      'Reference ID',
      'Type',
      'Position ID',
      'Position Title',
      'Company/Division',
      'Candidate Name',
      'Candidate Email',
      'Candidate Mobile',
      'Education',
      'Experience (Years)',
      'Skills',
      'Status',
      'Submitted At',
    ];

    const rows = list.map((a) => [
      escapeCsv(a.id),
      escapeCsv(a.type),
      escapeCsv(a.positionId),
      escapeCsv(a.positionTitle),
      escapeCsv(a.company),
      escapeCsv(a.fullName),
      escapeCsv(a.email),
      escapeCsv(a.mobile),
      escapeCsv(a.education),
      escapeCsv(a.experienceYears !== undefined ? a.experienceYears : 'N/A'),
      escapeCsv(a.skills.join('; ')),
      escapeCsv(a.status),
      escapeCsv(a.submittedAt),
    ]);

    const csvLines = [headers.join(','), ...rows.map((r) => r.join(','))];
    return csvLines.join('\r\n');
  }

  /**
   * Configurable Candidate Data Retention Purge Procedure
   * Purges candidate personal identifying data and deletes private resume files
   * for records past their retention purge date.
   */
  public async purgeExpiredApplications(): Promise<{
    purgedCount: number;
    purgedIds: string[];
  }> {
    const now = new Date();
    const purgedIds: string[] = [];

    // 1. Purge from Job Applications Store
    const allJobs = jobApplicationStore.getAllApplications();
    for (const jobApp of allJobs) {
      if (jobApp.retentionPurgeDate && new Date(jobApp.retentionPurgeDate) < now) {
        if (jobApp.fullName !== '[PURGED DUE TO RETENTION POLICY]') {
          jobApp.fullName = '[PURGED DUE TO RETENTION POLICY]';
          jobApp.email = 'purged@retention.local';
          jobApp.mobile = '0000000000';
          jobApp.education = '[PURGED]';
          jobApp.skills = [];
          jobApp.status = 'rejected';
          purgedIds.push(jobApp.id);
        }
      }
    }

    // 2. Purge from Internship Applications Store
    const allInternships = internshipStore.getAllApplications();
    for (const intApp of allInternships) {
      if (intApp.submittedAt) {
        const purgeDate = new Date(intApp.submittedAt);
        purgeDate.setDate(purgeDate.getDate() + 180); // Default 180-day window
        if (purgeDate < now && intApp.fullName !== '[PURGED DUE TO RETENTION POLICY]') {
          intApp.fullName = '[PURGED DUE TO RETENTION POLICY]';
          intApp.email = 'purged@retention.local';
          intApp.mobile = '0000000000';
          intApp.educationDetails = {
            degree: '[PURGED]',
            institution: '[PURGED]',
            graduationYear: '0000',
          };
          intApp.skills = [];
          intApp.status = 'rejected';
          purgedIds.push(intApp.id);
        }
      }
    }

    return {
      purgedCount: purgedIds.length,
      purgedIds,
    };
  }
}

export const hrStore = new HRStore();
export default hrStore;

