import React, { useState, useEffect } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import {
  X,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { Button } from '../common/Button';
import { internshipsApi } from '../../api/internships';

export type ProgramType = 'paid_internship' | 'unpaid_internship' | 'course';

interface StudentApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTrack?: string;
  initialProgramType?: ProgramType;
  internshipId?: string;
}

const INTERNSHIP_ROLES = [
  'Fullstack Development',
  'Prompt Engineering',
  'App Development',
  'Digital Marketing',
];

const COURSE_TRACKS = [
  'Python',
  'Web Development (Python, Java, Javascript)',
  'Prompt Engineering',
  'Machine Learning',
  'Data Science',
  'Networking',
  'DevOps',
];

export const StudentApplicationModal: React.FC<StudentApplicationModalProps> = ({
  isOpen,
  onClose,
  initialTrack,
  initialProgramType = 'paid_internship',
  internshipId,
}) => {
  const [programType, setProgramType] = useState<ProgramType>(initialProgramType);
  const [selectedTrack, setSelectedTrack] = useState<string>(initialTrack || 'Fullstack Development');

  // Student Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [institution, setInstitution] = useState('');
  const [degree, setDegree] = useState('');
  const [department, setDepartment] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('3rd Year');
  const [skills, setSkills] = useState('');
  const [queries, setQueries] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);

  // States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{
    reference: string;
    message: string;
  } | null>(null);

  // Sync initial values when modal opens or initial props change
  useEffect(() => {
    if (initialProgramType) {
      setProgramType(initialProgramType);
    }
    if (initialTrack) {
      setSelectedTrack(initialTrack);
    } else if (initialProgramType === 'course') {
      setSelectedTrack(COURSE_TRACKS[0]);
    } else {
      setSelectedTrack(INTERNSHIP_ROLES[0]);
    }
    setFormError(null);
    setSuccessResult(null);
  }, [isOpen, initialTrack, initialProgramType]);

  // Adjust default track when user switches between internship and course
  const handleProgramTypeChange = (newType: ProgramType) => {
    setProgramType(newType);
    if (newType === 'course') {
      if (!COURSE_TRACKS.includes(selectedTrack)) {
        setSelectedTrack(COURSE_TRACKS[0]);
      }
    } else {
      if (!INTERNSHIP_ROLES.includes(selectedTrack)) {
        setSelectedTrack(INTERNSHIP_ROLES[0]);
      }
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
      const allowedExts = ['.pdf', '.doc', '.docx'];

      if (!allowedExts.includes(ext)) {
        setFormError('Invalid file type. Please upload a PDF, DOC, or DOCX document.');
        setResumeFile(null);
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setFormError('File size exceeds the 5MB maximum limit.');
        setResumeFile(null);
        return;
      }

      setFormError(null);
      setResumeFile(file);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation
    if (!fullName.trim() || fullName.trim().length < 2) {
      setFormError('Please enter your full legal or student name (at least 2 characters).');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    const cleanedMobile = mobile.replace(/[\s\-+()]/g, '');
    const mobilePattern = /^(?:91)?[6-9]\d{9}$/;
    if (!mobilePattern.test(cleanedMobile)) {
      setFormError('Please enter a valid 10-digit Indian mobile number (e.g. 9876543210).');
      return;
    }

    if (!institution.trim()) {
      setFormError('Please enter your college or university name.');
      return;
    }

    if (!degree.trim()) {
      setFormError('Please specify your degree or ongoing academic qualification (e.g. B.Tech, B.E, BCA).');
      return;
    }

    if (!resumeFile) {
      setFormError('Please upload your resume (.pdf, .doc, or .docx).');
      return;
    }

    if (!consent) {
      setFormError('Please check the consent box to confirm your details are accurate.');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      // Map internship ID or fallback
      formData.append('internshipId', internshipId || (programType === 'course' ? 'CRS-REGISTRATION' : 'INT-FSD-001'));
      formData.append('fullName', fullName.trim());
      formData.append('email', email.trim().toLowerCase());
      formData.append('mobile', cleanedMobile);
      formData.append('degree', degree.trim());
      formData.append('institution', institution.trim());
      formData.append('graduationYear', '2026');
      formData.append('department', department.trim() || 'Engineering');
      formData.append('yearOfStudy', yearOfStudy);
      formData.append('skills', skills.trim() || selectedTrack);
      formData.append('programType', programType);
      formData.append('selectedTrack', selectedTrack);
      if (queries.trim()) {
        formData.append('queries', queries.trim());
      }
      if (portfolioUrl.trim()) {
        formData.append('portfolioUrl', portfolioUrl.trim());
      }
      formData.append('consent', 'true');
      formData.append('resume', resumeFile);

      const res = await internshipsApi.submitApplication(formData);

      if (!res.success) {
        setFormError(res.error || 'Failed to submit application. Please check your inputs.');
        return;
      }

      const ref =
        res.data?.applicationReference ||
        `INT-APP-${Date.now()}`;

      setSuccessResult({
        reference: ref,
        message: res.message || 'Your application and resume have been successfully registered.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error submitting application.';
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-start md:items-center justify-center p-3 sm-wide:p-6"
    >
      <div className="relative bg-white rounded-3xl shadow-elevated w-full max-w-2xl overflow-hidden border border-gray-200 animate-in fade-in zoom-in-95 duration-200 my-auto max-h-[calc(100dvh-1.5rem)] md:max-h-[90dvh] flex flex-col">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-brand-charcoal-dark via-purple-950 to-brand-violet text-white px-5 py-4 sm-wide:px-8 sm-wide:py-5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
              <GraduationCap className="w-5 h-5 text-purple-200" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm-wide:text-xl font-bold leading-snug">Student Registration &amp; Resume Submission</h2>
              <p className="text-xs text-purple-200 truncate">
                Official ZIMO Groups Talent Gateway &middot; Direct Database Archival
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white w-11 h-11 md:w-9 md:h-9 shrink-0 inline-flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto overscroll-contain p-5 sm-wide:p-8 space-y-6 flex-1">
          {successResult ? (
            <div className="py-8 text-center space-y-5">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-gray-900">Application Registered!</h3>
                <p className="text-sm text-gray-600 max-w-md mx-auto">
                  {successResult.message} Your resume document has been encrypted and safely archived into our talent database.
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 max-w-md mx-auto space-y-2 text-left">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Application Reference ID:</span>
                  <span className="font-mono font-bold text-brand-violet">{successResult.reference}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Selected Program:</span>
                  <span className="font-bold text-gray-900">
                    {programType === 'paid_internship'
                      ? 'Paid Internship (₹1,299)'
                      : programType === 'course'
                      ? 'Course Certification (₹899)'
                      : 'Unpaid Internship (Free)'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Track:</span>
                  <span className="font-semibold text-gray-800">{selectedTrack}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Resume Status:</span>
                  <span className="font-semibold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Stored in DB
                  </span>
                </div>
              </div>

              <div className="pt-4">
                <Button variant="primary" size="md" onClick={onClose}>
                  Done &amp; Close
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {formError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-800 text-xs">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* 1. Program Type Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider">
                  Select Program Category <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm-wide:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => handleProgramTypeChange('paid_internship')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      programType === 'paid_internship'
                        ? 'border-brand-violet bg-purple-50/80 ring-2 ring-brand-violet/20'
                        : 'border-gray-200 bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-900">Paid Internship</span>
                      <Sparkles className="w-3.5 h-3.5 text-brand-violet" />
                    </div>
                    <span className="text-sm font-extrabold text-brand-violet mt-1">₹1,299</span>
                    <span className="text-[10px] text-gray-500 mt-0.5">Mentored with Live Project</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleProgramTypeChange('unpaid_internship')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      programType === 'unpaid_internship'
                        ? 'border-brand-violet bg-purple-50/80 ring-2 ring-brand-violet/20'
                        : 'border-gray-200 bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-900">Unpaid Internship</span>
                      <GraduationCap className="w-3.5 h-3.5 text-gray-500" />
                    </div>
                    <span className="text-sm font-extrabold text-emerald-700 mt-1">Free</span>
                    <span className="text-[10px] text-gray-500 mt-0.5">Milestone / Self-Paced</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleProgramTypeChange('course')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      programType === 'course'
                        ? 'border-brand-violet bg-purple-50/80 ring-2 ring-brand-violet/20'
                        : 'border-gray-200 bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-900">Course Certification</span>
                      <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                    </div>
                    <span className="text-sm font-extrabold text-blue-700 mt-1">₹899</span>
                    <span className="text-[10px] text-gray-500 mt-0.5">All-Inclusive with Certificate</span>
                  </button>
                </div>
              </div>

              {/* 2. Track / Role Selection */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider">
                  {programType === 'course' ? 'Choose Course Track' : 'Choose Internship Role'}{' '}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedTrack}
                  onChange={(e) => setSelectedTrack(e.target.value)}
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-brand-violet focus:ring-1 focus:ring-brand-violet bg-white"
                >
                  {programType === 'course'
                    ? COURSE_TRACKS.map((t) => (
                        <option key={t} value={t}>
                          {t} — Course (₹899)
                        </option>
                      ))
                    : INTERNSHIP_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r} — {programType === 'paid_internship' ? 'Paid (₹1,299)' : 'Unpaid (Free)'}
                        </option>
                      ))}
                </select>
              </div>

              {/* 3. Personal & Contact Details */}
              <div className="grid grid-cols-1 sm-wide:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700">
                    Full Legal / Student Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Vignesh R"
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:border-brand-violet focus:ring-1 focus:ring-brand-violet"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vignesh@example.com"
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:border-brand-violet focus:ring-1 focus:ring-brand-violet"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700">
                    WhatsApp / Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="10-digit number (e.g. 9876543210)"
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:border-brand-violet focus:ring-1 focus:ring-brand-violet"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700">
                    College / University Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="e.g. Anna University / Mailam Eng. College"
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:border-brand-violet focus:ring-1 focus:ring-brand-violet"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700">
                    Degree <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    placeholder="e.g. B.Tech / B.E / BCA / B.Sc"
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:border-brand-violet focus:ring-1 focus:ring-brand-violet"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700">
                    Department / Branch <span className="text-gray-400 text-xs">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g. IT, CSE, ECE, Commerce"
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:border-brand-violet focus:ring-1 focus:ring-brand-violet"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700">
                    Current Year of Study <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={yearOfStudy}
                    onChange={(e) => setYearOfStudy(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:border-brand-violet focus:ring-1 focus:ring-brand-violet bg-white"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="Final Year">Final Year</option>
                    <option value="Recent Graduate">Recent Graduate</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700">
                    Key Technical Skills <span className="text-gray-400 text-xs">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="e.g. Python, React, JavaScript, SEO"
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:border-brand-violet focus:ring-1 focus:ring-brand-violet"
                  />
                </div>

                <div className="space-y-1.5 sm-wide:col-span-2">
                  <label className="block text-xs font-bold text-gray-700">
                    GitHub / LinkedIn Profile <span className="text-gray-400 text-xs">(Optional)</span>
                  </label>
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://github.com/... or https://linkedin.com/in/..."
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:border-brand-violet focus:ring-1 focus:ring-brand-violet"
                  />
                </div>
              </div>

              {/* 4. Formal Information Queries */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  Student Information Queries / Specific Learning Goals <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={queries}
                  onChange={(e) => setQueries(e.target.value)}
                  placeholder="Ask any queries about session timings, project scope, certificate formats, or specific skills you want to learn..."
                  className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:border-brand-violet focus:ring-1 focus:ring-brand-violet"
                />
              </div>

              {/* 5. Resume File Upload */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider">
                  Upload Student Resume (.pdf, .doc, .docx) <span className="text-red-500">*</span>
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-2xl p-4 text-center hover:border-brand-violet bg-gray-50/50 transition-colors">
                  <input
                    type="file"
                    id="modal-resume-upload"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label htmlFor="modal-resume-upload" className="cursor-pointer block space-y-1.5">
                    <Upload className="w-6 h-6 text-brand-violet mx-auto" />
                    {resumeFile ? (
                      <div className="flex items-center justify-center gap-2 text-xs font-semibold text-gray-900">
                        <FileText className="w-4 h-4 text-emerald-600" />
                        <span>{resumeFile.name} ({(resumeFile.size / 1024).toFixed(1)} KB)</span>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs font-semibold text-gray-700">
                          Click to browse or drag &amp; drop your resume document
                        </p>
                        <p className="text-[11px] text-gray-400">PDF, DOC, or DOCX (Maximum file size: 5 MB)</p>
                      </>
                    )}
                  </label>
                </div>
              </div>

              {/* 6. Consent Checkbox */}
              <div className="flex items-start gap-2.5 pt-1">
                <input
                  type="checkbox"
                  id="modal-consent"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded border-gray-300 text-brand-violet focus:ring-brand-violet"
                />
                <label htmlFor="modal-consent" className="text-xs text-gray-600 leading-relaxed cursor-pointer">
                  I certify that all educational information provided above is true and accurate. I agree to allow ZIMO Groups HR to evaluate my resume for the selected program.
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 flex flex-col-reverse sm-wide:flex-row items-stretch sm-wide:items-center justify-end gap-3 border-t border-gray-100">
                <Button type="button" variant="ghost" size="md" onClick={onClose} disabled={isSubmitting} className="w-full sm-wide:w-auto">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={isSubmitting}
                  className="w-full sm-wide:w-auto"
                >
                  {isSubmitting ? 'Registering & Uploading Resume...' : 'Submit Application & Resume'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
