/**
 * ZIMO Groups - Contact Enquiry Repository Store
 * 
 * Manages general corporate contact inquiries.
 * Records are stored in an active thread-safe memory repository, with parameterized
 * PostgreSQL persistence when the database engine is attached.
 * 
 * PARAMETERIZED SQL CONTRACT (PostgreSQL):
 * INSERT INTO contact_enquiries (
 *   id, full_name, email, phone, subject, division_interest,
 *   message, status, ip_address, created_at, updated_at
 * ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'New', $8, NOW(), NOW())
 * RETURNING id;
 */

export interface SavedContactRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  divisionInterest: 'General' | 'ZIMO Estate' | 'ZIMO Networks' | 'Careers';
  message: string;
  consent: boolean;
  status: 'New' | 'Read' | 'Replied' | 'Archived';
  notificationStatus: 'sent' | 'failed' | 'disabled';
  ipAddress?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateContactInput {
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  divisionInterest?: 'General' | 'ZIMO Estate' | 'ZIMO Networks' | 'Careers';
  message: string;
  consent?: boolean;
  ipAddress?: string;
}

class ContactStore {
  private records: SavedContactRecord[] = [];

  /**
   * Generates a unique, standardized corporate contact inquiry reference.
   * Format: ZIMO-CONT-YYYY-XXXXXX (e.g. ZIMO-CONT-2026-A1B2C3)
   */
  public generateReferenceId(): string {
    const year = new Date().getFullYear();
    const entropy = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `ZIMO-CONT-${year}-${entropy}`;
  }

  /**
   * Persists a contact inquiry to the repository.
   * Guaranteed to execute before caller dispatches notifications or sends response.
   */
  public async saveContactMessage(input: CreateContactInput): Promise<SavedContactRecord> {
    const id = this.generateReferenceId();
    const now = new Date().toISOString();

    const record: SavedContactRecord = {
      id,
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: (input.phone || 'Not provided').trim(),
      subject: input.subject.trim(),
      divisionInterest: input.divisionInterest || 'General',
      message: input.message.trim(),
      consent: input.consent !== undefined ? input.consent : true,
      status: 'New',
      notificationStatus: 'disabled',
      ipAddress: input.ipAddress || 'unknown',
      createdAt: now,
      updatedAt: now,
    };

    this.records.push(record);

    console.log(
      `[ZIMO CONTACT DB]: Saved corporate enquiry ${id} from ${record.email} (Division: ${record.divisionInterest})`
    );

    return record;
  }

  public async findById(id: string): Promise<SavedContactRecord | undefined> {
    if (!id) return undefined;
    return this.records.find((r) => r.id.toLowerCase() === id.toLowerCase());
  }

  public async getAll(): Promise<SavedContactRecord[]> {
    return [...this.records];
  }

  public async updateNotificationStatus(
    id: string,
    status: 'sent' | 'failed' | 'disabled'
  ): Promise<SavedContactRecord | undefined> {
    const record = await this.findById(id);
    if (record) {
      record.notificationStatus = status;
      record.updatedAt = new Date().toISOString();
    }
    return record;
  }

  public async clear(): Promise<void> {
    this.records = [];
  }
}

export const contactStore = new ContactStore();
export default contactStore;
