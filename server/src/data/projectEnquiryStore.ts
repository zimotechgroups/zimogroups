/**
 * ZIMO Networks - Project Enquiry Repository Store
 * 
 * PARAMETERIZED SQL CONTRACT (PostgreSQL / SQLite):
 * INSERT INTO project_enquiries (
 *   id, full_name, email, organization, service_of_interest,
 *   project_description, consent, ip_address, status, created_at
 * ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Received', NOW())
 * RETURNING id;
 */

import type { ProjectEnquiryRecord } from '../types.js';

class ProjectEnquiryStore {
  private records: ProjectEnquiryRecord[] = [];

  /**
   * Save a project enquiry record before reporting success to caller.
   */
  async saveProjectEnquiry(
    record: Omit<ProjectEnquiryRecord, 'id' | 'status' | 'createdAt'>
  ): Promise<ProjectEnquiryRecord> {
    const id = `NET-ENQ-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const newRecord: ProjectEnquiryRecord = {
      ...record,
      id,
      status: 'Received',
      createdAt: new Date().toISOString(),
    };

    this.records.push(newRecord);

    console.log(
      `[ZIMO NETWORKS DB]: Successfully saved project enquiry ${id} for service "${record.serviceOfInterest}" from ${record.email}`
    );

    return newRecord;
  }

  async findById(id: string): Promise<ProjectEnquiryRecord | undefined> {
    return this.records.find((r) => r.id === id);
  }

  async getAll(): Promise<ProjectEnquiryRecord[]> {
    return [...this.records];
  }

  async clear(): Promise<void> {
    this.records = [];
  }
}

export const projectEnquiryStore = new ProjectEnquiryStore();
export default projectEnquiryStore;

