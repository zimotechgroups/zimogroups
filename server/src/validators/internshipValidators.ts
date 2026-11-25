import { z } from 'zod';

export const InternshipApplicationSchema = z.object({
  internshipId: z.string().min(1, 'Internship reference is required'),
  fullName: z
    .string()
    .min(2, 'Full name must contain at least 2 characters')
    .max(100, 'Full name cannot exceed 100 characters'),
  email: z.string().email('Please enter a valid email address'),
  mobile: z
    .string()
    .regex(/^(?:\+?91)?[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number (e.g. 9876543210)'),
  degree: z.string().min(2, 'Please specify your degree or program of study'),
  institution: z.string().min(2, 'Please specify your college or university name'),
  graduationYear: z
    .string()
    .regex(/^(?:202[0-9]|203[0-5])$/, 'Please provide a valid graduation year (e.g. 2024 - 2030)'),
  skills: z
    .string()
    .min(2, 'Please list at least one relevant skill or area of study')
    .max(500, 'Skills list cannot exceed 500 characters'),
  portfolioUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  programType: z.enum(['paid_internship', 'unpaid_internship', 'course']).optional(),
  selectedTrack: z.string().optional(),
  department: z.string().optional(),
  yearOfStudy: z.string().optional(),
  queries: z.string().max(1500, 'Queries text cannot exceed 1500 characters').optional().or(z.literal('')),
  consent: z.literal(true, {
    errorMap: () => ({ message: 'You must review and consent to candidate privacy terms before submitting.' }),
  }),
  hp_website: z.string().optional(),
});

export type InternshipApplicationInput = z.infer<typeof InternshipApplicationSchema>;

export function verifyResumeSignature(
  buffer: Buffer,
  originalName: string
): { valid: boolean; detectedType?: string; error?: string } {
  if (!buffer || buffer.length < 4) {
    return { valid: false, error: 'Uploaded resume is empty or corrupted.' };
  }

  const dotIdx = originalName.lastIndexOf('.');
  if (dotIdx === -1) {
    return { valid: false, error: 'Resume file must have a valid extension (.pdf, .doc, or .docx).' };
  }

  const ext = originalName.slice(dotIdx).toLowerCase();
  const allowedExtensions = ['.pdf', '.doc', '.docx'];

  if (!allowedExtensions.includes(ext)) {
    return {
      valid: false,
      error: `Invalid file extension "${ext}". Only PDF, DOC, and DOCX resumes are accepted.`,
    };
  }

  // 1. PDF Magic Bytes: starts with %PDF- (0x25, 0x50, 0x44, 0x46)
  const isPdf = buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46;

  // 2. DOCX Magic Bytes: ZIP signature PK\x03\x04 (0x50, 0x4B, 0x03, 0x04)
  const isDocx = buffer[0] === 0x50 && buffer[1] === 0x4B && buffer[2] === 0x03 && buffer[3] === 0x04;

  // 3. DOC Magic Bytes: Compound File Binary Format (0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1)
  const isDoc =
    buffer.length >= 8 &&
    buffer[0] === 0xd0 &&
    buffer[1] === 0xcf &&
    buffer[2] === 0x11 &&
    buffer[3] === 0xe0 &&
    buffer[4] === 0xa1 &&
    buffer[5] === 0xb1 &&
    buffer[6] === 0x1a &&
    buffer[7] === 0xe1;

  if (ext === '.pdf') {
    if (!isPdf) {
      return {
        valid: false,
        error: 'File signature mismatch: file has .pdf extension but content is not a valid PDF.',
      };
    }
    return { valid: true, detectedType: 'application/pdf' };
  }

  if (ext === '.docx') {
    if (!isDocx) {
      return {
        valid: false,
        error: 'File signature mismatch: file has .docx extension but content is not a valid Word document.',
      };
    }
    return { valid: true, detectedType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
  }

  if (ext === '.doc') {
    if (!isDoc) {
      return {
        valid: false,
        error: 'File signature mismatch: file has .doc extension but content is not a valid legacy Word document.',
      };
    }
    return { valid: true, detectedType: 'application/msword' };
  }

  return { valid: false, error: 'Unsupported document format.' };
}

