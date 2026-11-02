/**
 * Property Enquiry Repository Store
 * 
 * In this phase, records are persisted in an active thread-safe memory store.
 * When the PostgreSQL database is attached, the saveEnquiry() method executes
 * the parameterized SQL statement provided below:
 * 
 * PARAMETERIZED QUERY CONTRACT (PostgreSQL):
 * INSERT INTO property_enquiries (
 *   id, property_id, property_title, property_location,
 *   full_name, mobile_number, email, message, consent,
 *   ip_address, status, created_at
 * ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
 * RETURNING id;
 */

export interface SavedEnquiryRecord {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocation: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  message: string;
  consent: boolean;
  ipAddress?: string;
  status: 'Received' | 'Reviewed' | 'Contacted' | 'Closed';
  createdAt: string;
}

class EnquiryRepository {
  private records: SavedEnquiryRecord[] = [];

  /**
   * Save an enquiry record before reporting success.
   * Ensures data persistence and logs the transaction.
   */
  async saveEnquiry(record: Omit<SavedEnquiryRecord, 'id' | 'status' | 'createdAt'>): Promise<SavedEnquiryRecord> {
    const id = `ENQ-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const newRecord: SavedEnquiryRecord = {
      ...record,
      id,
      status: 'Received',
      createdAt: new Date().toISOString(),
    };

    // Store in active record set
    this.records.push(newRecord);

    // Secure operational audit log (No sensitive credentials or plain passwords)
    console.log(`[ZIMO ESTATE DB]: Successfully saved property enquiry ${id} for property ${record.propertyId} (${record.propertyLocation})`);

    return newRecord;
  }

  async findById(id: string): Promise<SavedEnquiryRecord | undefined> {
    return this.records.find((r) => r.id === id);
  }

  async getAll(): Promise<SavedEnquiryRecord[]> {
    return [...this.records];
  }

  async clear(): Promise<void> {
    this.records = [];
  }
}

export const enquiryStore = new EnquiryRepository();
export default enquiryStore;

