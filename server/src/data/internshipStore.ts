import type {
  InternshipListing,
  InternshipApplicationRecord,
  InternshipApplicationStatus,
  InternshipAvailabilityStatus,
  HRRecruitmentNote,
} from '../types.js';

export const SERVER_DEMO_INTERNSHIPS: InternshipListing[] = [
  {
    id: 'DEMO-INT-001',
    title: '[DEMO] Real Estate Land Survey & Research Intern',
    division: 'ZIMO Estate',
    requiredSkills: ['DTCP Guidelines', 'Patta Verification', 'Field Survey', 'Tamil & English Fluency'],
    eligibility: [
      'Enrolled in or recent graduate of Civil Engineering, B.Com, BBA, or related fields',
      'Valid two-wheeler driving license for field visits in Panruti and Cuddalore',
    ],
    duration: '3 Months',
    workMode: 'On-site',
    location: 'Panruti, Tamil Nadu',
    stipend: '₹8,000 / month [DEMO - Owner to Confirm]',
    responsibilities: [
      'Assist senior surveyors in measuring physical boundaries and road frontage in Panruti',
      'Digitize local revenue extracts, Patta registers, and municipal layout approvals',
      'Compile historical guideline valuation datasets for corporate pricing benchmarks',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      '[DEMO INTERNSHIP] 3-month field research internship focused on verified land documentation and boundary validation in Panruti and Cuddalore.',
    isDemo: true,
    createdAt: '2026-02-15T09:00:00Z',
    updatedAt: '2026-02-15T09:00:00Z',
  },
  {
    id: 'DEMO-INT-002',
    title: '[DEMO] Full-Stack Web Systems & Cloud Intern',
    division: 'ZIMO Networks',
    requiredSkills: ['TypeScript', 'React', 'Node.js', 'REST APIs', 'Tailwind CSS'],
    eligibility: [
      'Students in B.E. / B.Tech / MCA in Computer Science, IT, or related fields',
      'Portfolio or GitHub repositories demonstrating clean web application projects',
    ],
    duration: '6 Months',
    workMode: 'Hybrid',
    location: 'Viluppuram, Tamil Nadu',
    stipend: '₹12,000 / month [DEMO - Owner to Confirm]',
    responsibilities: [
      'Build responsive, accessible corporate UI components using React, Vite, and Tailwind',
      'Assist with Express API development, rate limiting, and Zod data validation',
      'Perform automated cross-browser testing across mobile and desktop viewports',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      '[DEMO INTERNSHIP] 6-month software engineering internship building resilient web portals and API microservices for ZIMO Networks.',
    isDemo: true,
    createdAt: '2026-02-18T10:00:00Z',
    updatedAt: '2026-02-18T10:00:00Z',
  },
  {
    id: 'DEMO-INT-003',
    title: '[DEMO] Network Systems & Structured Cabling Intern',
    division: 'ZIMO Networks',
    requiredSkills: ['Structured Cabling', 'LAN Infrastructure', 'Routing Protocols', 'Hardware Diagnostics'],
    eligibility: [
      'Diploma or Degree in ECE, EEE, CS, IT, or Telecommunications Engineering',
      'Keen interest in enterprise networking infrastructure and hardware setups',
    ],
    duration: '3 Months',
    workMode: 'On-site',
    location: 'Cuddalore, Tamil Nadu',
    stipend: '[Stipend Disclosed Upon Selection / Owner to Confirm]',
    responsibilities: [
      'Assist network engineers with structured cabling rack dressing and patch termination',
      'Run diagnostic test sequences for bandwidth verification and latency monitoring',
      'Maintain asset registers and installation logs for client sites in Cuddalore',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      '[DEMO INTERNSHIP] Practical 3-month networking internship supporting enterprise physical cabling and LAN deployments in Cuddalore.',
    isDemo: true,
    createdAt: '2026-02-20T11:00:00Z',
    updatedAt: '2026-02-20T11:00:00Z',
  },
  // Test Case: EXPIRED DEADLINE - Must be rejected from public listing & applications
  {
    id: 'TEST-INT-EXPIRED-004',
    title: '[TEST] Expired Research Intern Role',
    division: 'ZIMO Groups Corporate',
    requiredSkills: ['Data Collation'],
    eligibility: ['Undergraduate students'],
    duration: '2 Months',
    workMode: 'On-site',
    location: 'Viluppuram, Tamil Nadu',
    stipend: '[Stipend to Confirm]',
    responsibilities: ['Legacy research archive'],
    deadline: '2025-01-01', // EXPIRED!
    status: 'available',
    summary: '[TEST RECORD] Expired internship to verify automatic expiration filtering.',
    isDemo: true,
    createdAt: '2024-11-01T08:00:00Z',
    updatedAt: '2024-11-01T08:00:00Z',
  },
  // Test Case: CLOSED STATUS - Must be rejected from public listing & applications
  {
    id: 'TEST-INT-CLOSED-005',
    title: '[TEST] Closed Operations Intern Role',
    division: 'ZIMO Estate',
    requiredSkills: ['Administrative Operations'],
    eligibility: ['Diploma holders'],
    duration: '3 Months',
    workMode: 'On-site',
    location: 'Viluppuram, Tamil Nadu',
    stipend: '[Stipend to Confirm]',
    responsibilities: ['Closed administrative support'],
    deadline: '2026-12-31',
    status: 'closed', // CLOSED!
    summary: '[TEST RECORD] Closed internship to verify status filtering and application rejection.',
    isDemo: true,
    createdAt: '2026-01-15T09:00:00Z',
    updatedAt: '2026-01-15T09:00:00Z',
  },
];

class InternshipStore {
  private internships: InternshipListing[] = [...SERVER_DEMO_INTERNSHIPS];
  private applications: InternshipApplicationRecord[] = [];

  public reset(): void {
    this.internships = [...SERVER_DEMO_INTERNSHIPS];
    this.applications = [];
  }

  public getInternships(params: {
    search?: string;
    division?: string;
    workMode?: string;
    location?: string;
    includeDemo?: boolean;
  } = {}): InternshipListing[] {
    const today = new Date().toISOString().split('T')[0];
    let filtered = this.internships.filter(
      (item) => item.status === 'available' && item.deadline >= today
    );

    const includeDemo = params.includeDemo !== false && process.env.ENABLE_DEMO_DATA !== 'false';
    if (!includeDemo) {
      filtered = filtered.filter((item) => !item.isDemo);
    }

    if (params.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.requiredSkills.some((s) => s.toLowerCase().includes(q)) ||
          item.id.toLowerCase().includes(q)
      );
    }

    if (params.division && params.division !== 'All') {
      const div = params.division.toLowerCase();
      filtered = filtered.filter((item) => item.division.toLowerCase() === div);
    }

    if (params.workMode && params.workMode !== 'All') {
      const mode = params.workMode.toLowerCase();
      filtered = filtered.filter((item) => item.workMode.toLowerCase() === mode);
    }

    if (params.location && params.location !== 'All') {
      const loc = params.location.toLowerCase();
      filtered = filtered.filter((item) => item.location.toLowerCase().includes(loc));
    }

    return filtered;
  }

  public getInternshipById(id: string): InternshipListing | undefined {
    return this.internships.find((item) => item.id.toLowerCase() === id.toLowerCase());
  }

  public isDuplicate(email: string, internshipId: string): boolean {
    const cleanEmail = email.trim().toLowerCase();
    const cleanId = internshipId.trim().toLowerCase();
    return this.applications.some(
      (app) => app.email.toLowerCase() === cleanEmail && app.internshipId.toLowerCase() === cleanId
    );
  }

  public saveApplication(record: InternshipApplicationRecord): InternshipApplicationRecord {
    this.applications.push(record);
    return record;
  }

  public getApplicationById(id: string): InternshipApplicationRecord | undefined {
    return this.applications.find((app) => app.id.toLowerCase() === id.toLowerCase());
  }

  public updateApplicationStatus(
    id: string,
    newStatus: InternshipApplicationStatus,
    changedBy = 'HR Talent Acquisition',
    note?: string
  ): InternshipApplicationRecord | undefined {
    const app = this.getApplicationById(id);
    if (!app) return undefined;

    app.status = newStatus;
    app.statusHistory.push({
      status: newStatus,
      changedAt: new Date().toISOString(),
      changedBy,
      note: note || `Status updated to ${newStatus}`,
    });

    return app;
  }

  public getAllApplications(): InternshipApplicationRecord[] {
    return [...this.applications];
  }

  public getAllInternshipsForAdmin(): InternshipListing[] {
    return [...this.internships];
  }

  public createInternship(
    data: Omit<InternshipListing, 'id' | 'createdAt' | 'updatedAt'>
  ): InternshipListing {
    const id = `INT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
    const now = new Date().toISOString();
    const newInternship: InternshipListing = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.internships.unshift(newInternship);
    return newInternship;
  }

  public updateInternship(
    id: string,
    updates: Partial<InternshipListing>
  ): InternshipListing | undefined {
    const index = this.internships.findIndex((i) => i.id.toLowerCase() === id.toLowerCase());
    if (index === -1) return undefined;
    const existing = this.internships[index];
    const updated: InternshipListing = {
      ...existing,
      ...updates,
      id: existing.id, // Preserve immutable ID
      updatedAt: new Date().toISOString(),
    };
    this.internships[index] = updated;
    return updated;
  }

  public updateInternshipStatus(
    id: string,
    status: InternshipAvailabilityStatus
  ): InternshipListing | undefined {
    return this.updateInternship(id, { status });
  }

  public addNote(applicationId: string, note: HRRecruitmentNote): boolean {
    const app = this.getApplicationById(applicationId);
    if (!app) return false;
    app.notes = app.notes || [];
    app.notes.push(note);
    return true;
  }

  public clearApplications(): void {
    this.applications = [];
  }
}

export const internshipStore = new InternshipStore();

