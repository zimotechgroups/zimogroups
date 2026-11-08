/**
 * Core business constants and domain models for ZIMO Groups
 */
// ZIMO Estate location boundary rule:
// ZIMO Estate serves ONLY Viluppuram, Panruti, and Cuddalore, Tamil Nadu, India.
export const ALLOWED_ESTATE_LOCATIONS = [
    'Viluppuram',
    'Panruti',
    'Cuddalore',
];
export const ALLOWED_ESTATE_STATE = 'Tamil Nadu';
export const ALLOWED_ESTATE_COUNTRY = 'India';
// Transaction types: always strictly separated from Property Category
export const TRANSACTION_TYPES = ['Sale', 'Rent', 'Lease'];
// Property categories (Canonical 7 categories)
export const PROPERTY_CATEGORIES = [
    'Residential',
    'Commercial',
    'Industrial',
    'Agricultural',
    'Mixed-use',
    'Transportation and infrastructure',
    'Recreational and open-space land',
];
// Property Publishing Status
export const PROPERTY_PUBLISH_STATUSES = ['published', 'draft', 'archived'];
// Property Lifecycle Status
export const PROPERTY_LIFECYCLE_STATUSES = [
    'Available',
    'Under Negotiation',
    'Sold',
    'Rented',
    'Leased',
];
// Land Layout Names
export const LAND_LAYOUT_NAMES = [
    'Senthoor Garden',
    'Sri Vijayashakthi Nagar',
    'Om Sakthi Nagar',
];
// Land Availability Statuses
export const LAND_AVAILABILITY_STATUSES = [
    'Available',
    'Sold',
    'Pending Verification',
    'Unpublished',
];
// Admin Roles & Auth (Phase 6 & 11)
export const USER_ROLES = [
    'superadmin',
    'super_admin',
    'estate_admin',
    'estate_manager',
    'hr_admin',
    'hr_manager',
    'hr_viewer',
];
// Career Types (Phase 8)
export const EMPLOYMENT_TYPES = [
    'Full-time',
    'Part-time',
    'Contract',
    'Internship',
];
export const JOB_STATUSES = ['draft', 'published', 'closed', 'archived'];
export const JOB_COMPANIES = [
    'ZIMO Groups',
    'ZIMO Estate',
    'ZIMO Networks',
];
export const JOB_WORKPLACE_TYPES = ['On-site', 'Hybrid', 'Remote'];
// ZIMO Networks Proposed Service Categories & Project Enquiries (Phase 7)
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
];
// Phase 9: Internships Domain Models
export const INTERNSHIP_WORK_MODES = ['On-site', 'Hybrid', 'Remote'];
export const INTERNSHIP_AVAILABILITY_STATUSES = ['available', 'closed', 'draft', 'archived'];
export const INTERNSHIP_APPLICATION_STATUSES = [
    'submitted',
    'under_review',
    'shortlisted',
    'rejected',
    'accepted',
];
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
];
/**
 * Owner-Approved Extra Fields Configuration
 * Extends the mandatory application fields with owner-sanctioned parameters.
 */
export const JOB_APPLICATION_EXTRA_FIELDS_CONFIG = {
    enableCurrentLocation: true,
    enableNoticePeriod: true,
    enablePortfolioUrl: true,
};
/**
 * Configurable Candidate Data Retention Policy
 * Applications and attached resume credentials are held strictly for 180 days
 * for recruitment evaluation and audit compliance before becoming eligible for purge.
 */
export const JOB_APPLICATION_RETENTION_POLICY = {
    retentionDays: 180,
    purgeEnabled: false, // Documented retention policy; automated deletion deferred
    description: 'Candidate applications, personal data, and uploaded resume credentials are held strictly for 180 days from submission date for recruitment review and compliance, after which records are eligible for scheduled purge.',
};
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
];

