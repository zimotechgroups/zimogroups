import crypto from 'crypto';
import type {
  JobApplicationRecord,
  JobApplicationStatus,
  JobApplicationStatusHistory,
  HRRecruitmentNote,
} from '../types.js';
import { JOB_APPLICATION_RETENTION_POLICY } from '../types.js';

class JobApplicationStore {
  private applications: JobApplicationRecord[] = [];
  private simulateDbFailure: boolean = false;

  public setSimulateDbFailure(val: boolean): void {
    this.simulateDbFailure = val;
  }

  public resetStore(): void {
    this.applications = [];
    this.simulateDbFailure = false;
  }

  /**
   * Generates a unique reference formatted as:
   * ZIMO-JOB-YYYY-XXXXXX (e.g. ZIMO-JOB-2026-A1B2C3)
   */
  public generateReference(): string {
    const year = new Date().getFullYear();
    const hex = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `ZIMO-JOB-${year}-${hex}`;
  }

  /**
   * Duplicate detection: checks if an application with the same email
   * and target jobId already exists.
   */
  public isDuplicate(email: string, jobId: string): boolean {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedJobId = jobId.trim().toLowerCase();
    return this.applications.some(
      (app) =>
        app.email.toLowerCase() === normalizedEmail &&
        app.jobId.toLowerCase() === normalizedJobId
    );
  }

  /**
   * Saves application within an atomic / simulated transaction.
   * If database persistence fails, the file write callback must roll back (delete written file).
   */
  public async saveTransactional(
    record: JobApplicationRecord
  ): Promise<{ success: boolean; record?: JobApplicationRecord; error?: string }> {
    if (this.simulateDbFailure || process.env.SIMULATE_DB_FAILURE === 'true') {
      return {
        success: false,
        error: 'Database transaction aborted: Simulated storage tier write failure.',
      };
    }

    // Set retention purge date strictly according to config policy
    const purgeDate = new Date(
      Date.now() + JOB_APPLICATION_RETENTION_POLICY.retentionDays * 24 * 60 * 60 * 1000
    ).toISOString();

    const finalizedRecord: JobApplicationRecord = {
      ...record,
      retentionPolicyDays: JOB_APPLICATION_RETENTION_POLICY.retentionDays,
      retentionPurgeDate: purgeDate,
    };

    this.applications.push(finalizedRecord);
    return {
      success: true,
      record: finalizedRecord,
    };
  }

  public getApplicationByReference(id: string): JobApplicationRecord | undefined {
    return this.applications.find((app) => app.id.toUpperCase() === id.trim().toUpperCase());
  }

  public getAllApplications(): JobApplicationRecord[] {
    return [...this.applications];
  }

  public updateNotificationStatus(
    reference: string,
    status: 'sent' | 'failed' | 'disabled',
    errorMessage?: string
  ): boolean {
    const app = this.getApplicationByReference(reference);
    if (!app) return false;

    app.emailNotificationStatus = status;
    if (errorMessage) {
      app.emailNotificationError = errorMessage;
    }
    return true;
  }

  public updateStatus(
    reference: string,
    newStatus: JobApplicationStatus,
    changedBy: string = 'Staff',
    notes?: string
  ): boolean {
    const app = this.getApplicationByReference(reference);
    if (!app) return false;

    const historyRow: JobApplicationStatusHistory = {
      status: newStatus,
      changedAt: new Date().toISOString(),
      changedBy,
      notes,
    };

    app.status = newStatus;
    app.statusHistory.push(historyRow);
    return true;
  }

  public addNote(reference: string, note: HRRecruitmentNote): boolean {
    const app = this.getApplicationByReference(reference);
    if (!app) return false;
    app.notes = app.notes || [];
    app.notes.push(note);
    return true;
  }
}

export const jobApplicationStore = new JobApplicationStore();
export default jobApplicationStore;

