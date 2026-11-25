/**
 * Core business constants and domain models for ZIMO Groups
 */

// ZIMO Estate location boundary rule:
// ZIMO Estate serves ONLY Viluppuram, Panruti, and Cuddalore, Tamil Nadu, India.
export const ALLOWED_ESTATE_LOCATIONS = [
  'Viluppuram',
  'Panruti',
  'Cuddalore',
] as const;

export type EstateLocation = (typeof ALLOWED_ESTATE_LOCATIONS)[number];

export const ALLOWED_ESTATE_STATE = 'Tamil Nadu';
export const ALLOWED_ESTATE_COUNTRY = 'India';

// Transaction types: always strictly separated from Property Category
export const TRANSACTION_TYPES = ['Sale', 'Rent', 'Lease'] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

// Property categories (Canonical 7 categories)
export const PROPERTY_CATEGORIES = [
  'Residential',
  'Commercial',
  'Industrial',
  'Agricultural',
  'Mixed-use',
  'Transportation and infrastructure',
  'Recreational and open-space land',
] as const;
export type PropertyCategory = (typeof PROPERTY_CATEGORIES)[number];

// Property Publishing Status
export const PROPERTY_PUBLISH_STATUSES = ['published', 'draft', 'archived'] as const;
export type PropertyPublishStatus = (typeof PROPERTY_PUBLISH_STATUSES)[number];

// Property Lifecycle Status
export const PROPERTY_LIFECYCLE_STATUSES = [
  'Available',
  'Under Negotiation',
  'Sold',
  'Rented',
  'Leased',
] as const;
export type PropertyLifecycleStatus = (typeof PROPERTY_LIFECYCLE_STATUSES)[number];

// Property Image Metadata (Phase 6 managed upload)
export interface PropertyImageMetadata {
  id: string;
  url: string;
  sizeBytes: number;
  mimeType: string;
  altText: string;
  isMain: boolean;
  order: number;
}

// Property Listing entity
export interface PropertyListing {
  id: string; // e.g. DEMO-PROP-001
  title: string;
  category: PropertyCategory;
  transactionType: TransactionType;
  location: EstateLocation;
  addressSummary?: string; // Specific area within the allowed location
  state: 'Tamil Nadu';
  country: 'India';
  landArea: number;
  areaUnit: 'sq.ft' | 'acres' | 'ground' | 'cents';
  areaSqFt?: number; // Normalized area in sq.ft for numerical range filtering
  price?: number; // Optional: price in INR (only if supplied)
  priceDisplay?: string; // Formatted price or "[Price on Request / Owner to Confirm]"
  rentLeaseTerms?: string; // Terms if transactionType is Rent or Lease
  mainImage: string;
  galleryImages?: string[];
  images?: PropertyImageMetadata[];
  shortDescription: string;
  description?: string;
  features?: string[];
  status: PropertyPublishStatus; // Only published properties may be shown in public listings
  lifecycleStatus?: PropertyLifecycleStatus; // Available, Under Negotiation, Sold, Rented, Leased
  isComplete: boolean; // Only complete properties may be shown in public listings
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

// Admin Roles & Auth (Phase 6 & 11)
export const USER_ROLES = [
  'superadmin',
  'super_admin',
  'estate_admin',
  'estate_manager',
  'hr_admin',
  'hr_manager',
  'hr_viewer',
] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  entityType: 'property' | 'enquiry' | 'auth' | 'project_enquiry' | 'job_application' | 'internship' | 'system';
  entityId: string;
  actorEmail: string;
  actorRole: string;
  details: string;
  timestamp: string;
}

// Property Enquiry submission payload (Phase 5)
export interface PropertyEnquirySubmission {
  propertyId: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  message?: string;
  consent: boolean;
  hp_website?: string; // Honeypot spam trap
}

// Property Enquiry entity
export interface PropertyEnquiry {
  id: string;
  propertyId?: string;
  propertyTitle?: string;
  fullName: string;
  email: string;
  phone: string;
  targetLocation: EstateLocation;
  interestedCategory: PropertyCategory;
  interestedTransactionType: TransactionType;
  message: string;
  status: 'Pending' | 'Contacted' | 'Closed';
  createdAt: string;
}

// =========================================================================
// ZIMO ESTATE: RESIDENTIAL LAND LISTINGS & LAYOUT MANAGEMENT
// =========================================================================

export const LAND_LAYOUT_NAMES = [
  'Senthoor Garden',
  'Sri Vijayashakthi Nagar',
  'Om Sakthi Nagar',
] as const;
export type LandLayoutName = (typeof LAND_LAYOUT_NAMES)[number];

export const LAND_AVAILABILITY_STATUSES = [
  'Available',
  'Sold',
  'Pending Verification',
  'Unpublished',
] as const;
export type LandAvailabilityStatus = (typeof LAND_AVAILABILITY_STATUSES)[number];

export interface LandPlot {
  id: string;
  layoutId?: string;
  layoutName: LandLayoutName;
  tamilLayoutName?: string;
  plotNumber: string;
  propertyType: string;
  totalAreaSqFt: number;
  plotLength?: string;
  plotWidth?: string;
  facingDirection?: string;
  roadAccess?: string;
  surveyNumber?: string;
  fullAddress: string;
  village: string;
  town?: string;
  taluk: string;
  district: string;
  state: 'Tamil Nadu';
  country?: 'India';
  pinCode: string;
  coordinates?: { lat: number; lng: number };
  googleMapsCoordinates?: string;
  googleMapsSearchRef?: string;
  locationVerified?: boolean;
  nearbyLandmarks?: string[];
  propertyDescription: string;
  price?: number;
  pricePerSqFt?: number;
  pricingType?: 'fixed' | 'negotiable' | 'on_request';
  priceVisible?: boolean;
  priceDisplay: string;
  lastPriceUpdatedDate?: string;
  propertyImages: string[];
  layoutMap: string;
  galleryImages?: string[];
  availabilityStatus: LandAvailabilityStatus;
  dataVerificationStatus?: 'Verified' | 'Pending Verification' | 'Unverified';
  approvalStatus?: 'Approved' | 'Pending' | 'Rejected';
  approvedBy?: string;
  penMarkingDetected?: boolean;
  soldMarkingConfirmed?: boolean;
  verificationNotes?: string;
  createdDate: string;
  lastUpdatedDate: string;
  publishedDate?: string;
}

export interface LandEnquirySubmission {
  fullName: string;
  customerName?: string;
  mobileNumber: string;
  email: string;
  interestedLayout: LandLayoutName;
  interestedPlotNumber: string;
  plotId?: string;
  message?: string;
  consent: boolean;
  privacyConsent?: boolean;
  hp_website?: string;
  website?: string;
}

export interface LandEnquiryRecord {
  id: string;
  referenceId?: string;
  plotId?: string;
  fullName: string;
  customerName?: string;
  mobileNumber: string;
  email: string;
  interestedLayout: LandLayoutName;
  interestedPlotNumber: string;
  message: string;
  consent: boolean;
  status: 'Received' | 'Reviewed' | 'Contacted' | 'Closed';
  ipAddress?: string;
  createdDate: string;
  createdAt?: string;
}

// Career Types (Phase 8)
export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const JOB_STATUSES = ['draft', 'published', 'closed', 'archived'] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const JOB_COMPANIES = [
  'ZIMO Groups',
  'ZIMO Estate',
  'ZIMO Networks',
] as const;
export type JobCompany = (typeof JOB_COMPANIES)[number];
export type JobDivision = JobCompany | string;

export const JOB_WORKPLACE_TYPES = ['On-site', 'Hybrid', 'Remote'] as const;
export type JobWorkplaceType = (typeof JOB_WORKPLACE_TYPES)[number];

export interface JobOpening {
  id: string;
  title: string;
  company: JobCompany;
  division?: string;
  department: string;
  location: string;
  workplaceType: JobWorkplaceType;
  employmentType: EmploymentType;
  type?: string; // backwards compatibility
  requiredSkills: string[];
  qualifications: string[];
  requirements?: string[]; // backwards compatibility
  experience: string;
  experienceLevel?: string; // backwards compatibility
  responsibilities: string[];
  applicationDeadline: string; // YYYY-MM-DD
  status: JobStatus;
  summary: string;
  salary?: string;
  isDemo: boolean;
  postedAt?: string;
  createdAt?: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  division: JobDivision;
  fullName: string;
  email: string;
  phone: string;
  experienceYears: number;
  highestEducation: string;
  portfolioUrl?: string;
  coverLetter?: string;
  resumeFileName?: string;
  status: 'Received' | 'Screening' | 'Interview' | 'Offered' | 'Rejected';
  createdAt: string;
}

export interface GeneralContactMessage {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  divisionInterest: 'General' | 'ZIMO Estate' | 'ZIMO Networks' | 'Careers';
  message: string;
  createdAt: string;
}

// ZIMO Networks Confirmed Service & Product Categories (Phase 7 & Owner Specifications)
export const NETWORKS_SERVICE_CATEGORIES = [
  'Custom Software Development',
  'Software',
  'Website Development',
  'Web Apps',
  'Mobile Apps',
  'AI/ML',
  'IoT Systems',
  'Embedded & Automation Solutions',
  'Electronic Product Development',
  'Prototyping & Product Design',
  'System Integration & Testing',
  'Deployment & Technical Support',
  'Technical Internships & Practical Training',
  'Cloud',
  'UI/UX',
  'IT Consulting',
] as const;

export type NetworksServiceCategory = (typeof NETWORKS_SERVICE_CATEGORIES)[number];

export interface ProjectEnquirySubmission {
  fullName: string;
  email: string;
  organization?: string;
  serviceOfInterest: string;
  projectDescription: string;
  consent: boolean;
  hp_website?: string; // Honeypot spam trap
}

export interface ProjectEnquiryRecord {
  id: string;
  fullName: string;
  email: string;
  organization?: string;
  serviceOfInterest: string;
  projectDescription: string;
  consent: boolean;
  ipAddress?: string;
  status: 'Received' | 'Reviewed' | 'Contacted' | 'Closed';
  createdAt: string;
}

// Phase 9: Internships Domain Models
export const INTERNSHIP_WORK_MODES = ['On-site', 'Hybrid', 'Remote'] as const;
export type InternshipWorkMode = (typeof INTERNSHIP_WORK_MODES)[number];

export const INTERNSHIP_AVAILABILITY_STATUSES = ['available', 'closed', 'draft', 'archived'] as const;
export type InternshipAvailabilityStatus = (typeof INTERNSHIP_AVAILABILITY_STATUSES)[number];

export const INTERNSHIP_APPLICATION_STATUSES = [
  'submitted',
  'under_review',
  'shortlisted',
  'rejected',
  'accepted',
] as const;
export type InternshipApplicationStatus = (typeof INTERNSHIP_APPLICATION_STATUSES)[number];

export interface InternshipListing {
  id: string; // e.g. INT-EST-001
  title: string;
  division: JobDivision;
  requiredSkills: string[];
  eligibility: string[];
  duration: string; // e.g. '3 Months'
  workMode: InternshipWorkMode;
  location: string;
  stipend?: string; // only if confirmed, never assumed!
  responsibilities: string[];
  deadline: string; // YYYY-MM-DD
  status: InternshipAvailabilityStatus;
  summary: string;
  categoryType?: 'internship' | 'course';
  paidFee?: number; // 1299 for paid internship, 899 for courses
  unpaidAvailable?: boolean; // true for internships
  isDemo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface StoredResumeFile {
  originalName: string;
  storedFilename: string;
  storedPath: string; // private storage directory (never public URL)
  mimeType: string;
  sizeBytes: number;
  fileExtension: string;
  contentSignatureValid: boolean;
}

export interface InternshipEducationDetails {
  degree: string;
  institution: string;
  graduationYear: string;
  department?: string;
  yearOfStudy?: string;
}

export interface InternshipApplicationSubmission {
  internshipId: string;
  fullName: string;
  email: string;
  mobile: string;
  educationDetails: InternshipEducationDetails;
  skills: string[];
  portfolioUrl?: string;
  programType?: 'paid_internship' | 'unpaid_internship' | 'course';
  selectedTrack?: string;
  queries?: string;
  consent: boolean;
  hp_website?: string;
}

export interface InternshipApplicationRecord {
  id: string; // e.g. INT-APP-2026-...
  internshipId: string;
  internshipTitle: string;
  division: string;
  fullName: string;
  email: string;
  mobile: string;
  educationDetails: InternshipEducationDetails;
  skills: string[];
  portfolioUrl?: string;
  programType?: 'paid_internship' | 'unpaid_internship' | 'course';
  selectedTrack?: string;
  queries?: string;
  fee?: number;
  resume: StoredResumeFile;
  consent: boolean;
  ipAddress?: string;
  status: InternshipApplicationStatus;
  statusHistory: {
    status: InternshipApplicationStatus;
    changedAt: string;
    changedBy?: string;
    note?: string;
  }[];
  notes?: HRRecruitmentNote[];
  submittedAt: string;
}

// ============================================================================
// Phase 10: Job Applications & Retention Policy Models
// ============================================================================

export const JOB_APPLICATION_STATUSES = [
  'submitted',
  'under_review',
  'shortlisted',
  'rejected',
  'accepted',
  'hired',
] as const;

export type JobApplicationStatus = (typeof JOB_APPLICATION_STATUSES)[number];

export interface JobApplicationStatusHistory {
  status: JobApplicationStatus;
  changedAt: string;
  changedBy: string;
  notes?: string;
}

export interface JobApplicationExtraFields {
  currentLocation?: string;
  noticePeriodDays?: number;
  portfolioUrl?: string;
  coverLetter?: string;
}

/**
 * Owner-Approved Extra Fields Configuration
 * Extends the mandatory application fields with owner-sanctioned parameters.
 */
export const JOB_APPLICATION_EXTRA_FIELDS_CONFIG = {
  enableCurrentLocation: true,
  enableNoticePeriod: true,
  enablePortfolioUrl: true,
} as const;

/**
 * Configurable Candidate Data Retention Policy
 * Applications and attached resume credentials are held strictly for 180 days
 * for recruitment evaluation and audit compliance before becoming eligible for purge.
 */
export const JOB_APPLICATION_RETENTION_POLICY = {
  retentionDays: 180,
  purgeEnabled: false, // Documented retention policy; automated deletion deferred
  description:
    'Candidate applications, personal data, and uploaded resume credentials are held strictly for 180 days from submission date for recruitment review and compliance, after which records are eligible for scheduled purge.',
} as const;

export interface JobApplicationRecord {
  id: string; // e.g. ZIMO-JOB-YYYY-XXXXXX
  jobId: string;
  jobTitle: string;
  company: string;
  fullName: string;
  email: string;
  mobile: string;
  education: string;
  experienceYears: number;
  skills: string[];
  extraFields?: JobApplicationExtraFields;
  resume: StoredResumeFile;
  consent: boolean;
  status: JobApplicationStatus;
  statusHistory: JobApplicationStatusHistory[];
  notes?: HRRecruitmentNote[];
  emailNotificationStatus: 'sent' | 'failed' | 'disabled' | 'pending';
  emailNotificationError?: string;
  retentionPolicyDays: number;
  retentionPurgeDate: string;
  submittedAt: string;
  ipAddress?: string;
}

// ============================================================================
// Phase 11: HR Dashboard & Candidate Review Models
// ============================================================================

export const HR_APPLICATION_STATUSES = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected',
  'Withdrawn',
] as const;

export type HRApplicationStatus = (typeof HR_APPLICATION_STATUSES)[number];

export interface HRRecruitmentNote {
  id: string;
  authorEmail: string;
  authorRole: UserRole;
  text: string;
  createdAt: string;
}

export interface HRUnifiedApplication {
  id: string; // ZIMO-JOB-... or INT-APP-...
  type: 'job' | 'internship';
  positionId: string;
  positionTitle: string;
  company: string;
  department?: string;
  fullName: string;
  email: string;
  mobile: string;
  education: string;
  experienceYears?: number;
  skills: string[];
  resume: StoredResumeFile;
  extraFields?: {
    currentLocation?: string;
    noticePeriodDays?: number;
    portfolioUrl?: string;
    coverLetter?: string;
    programType?: string;
    selectedTrack?: string;
    fee?: string;
    queries?: string;
    department?: string;
    yearOfStudy?: string;
  };
  consent: boolean;
  status: HRApplicationStatus;
  statusHistory: Array<{
    status: HRApplicationStatus | string;
    changedAt: string;
    changedBy: string;
    notes?: string;
  }>;
  notes?: HRRecruitmentNote[];
  retentionPolicyDays: number;
  retentionPurgeDate: string;
  submittedAt: string;
}

export interface HROverviewMetrics {
  publishedJobsCount: number;
  publishedInternshipsCount: number;
  totalApplicationsCount: number;
  jobApplicationsCount: number;
  internshipApplicationsCount: number;
  pendingReviewCount: number;
  statusCounts: Record<HRApplicationStatus, number>;
  recentApplications: Array<{
    id: string;
    type: 'job' | 'internship';
    positionId: string;
    positionTitle: string;
    company: string;
    fullName: string;
    email: string;
    status: HRApplicationStatus;
    submittedAt: string;
  }>;
}



