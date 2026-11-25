import React, { useState, useEffect } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, AlertCircle, Upload, FileText, X } from 'lucide-react';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { Button } from '../components/common/Button';
import { LoadingState } from '../components/common/LoadingState';
import { SEO } from '../components/common/SEO';
import { jobsApi } from '../api/jobs';
import { api } from '../api/client';
import type { JobOpening } from '../../../shared/types';
import { SITE_CONFIG } from '../config/siteContent';

export const JobApply: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [job, setJob] = useState<JobOpening | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Mandatory Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [education, setEducation] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [skills, setSkills] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);

  // Owner-Approved Extra Fields (Configurable)
  const [currentLocation, setCurrentLocation] = useState('');
  const [noticePeriodDays, setNoticePeriodDays] = useState('30');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');

  // Honeypot spam trap
  const [honeypot, setHoneypot] = useState('');

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedData, setSubmittedData] = useState<{
    applicationReference: string;
    jobTitle: string;
    company: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    const fetchJob = async () => {
      if (!id) return;
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const res = await jobsApi.getJobById(id);
        if (res.success && res.data) {
          setJob(res.data);
        } else {
          setErrorMessage(res.error || `Position "${id}" was not found or is no longer accepting applications.`);
        }
      } catch {
        setErrorMessage('Failed to connect to job service.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const maxBytes = 5 * 1024 * 1024; // 5 MB

      if (file.size > maxBytes) {
        setFormError('Resume file size exceeds the 5MB maximum limit. Please choose a smaller file.');
        setResumeFile(null);
        e.target.value = '';
        return;
      }

      const validExts = ['.pdf', '.doc', '.docx'];
      const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
      if (!validExts.includes(ext)) {
        setFormError('Invalid file format. Only PDF, DOC, and DOCX resumes are accepted.');
        setResumeFile(null);
        e.target.value = '';
        return;
      }

      setFormError(null);
      setResumeFile(file);
    }
  };

  const handleRemoveFile = () => {
    setResumeFile(null);
    const input = document.getElementById('app-resume-upload') as HTMLInputElement | null;
    if (input) input.value = '';
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Bot detection
    if (honeypot.trim() !== '') {
      setFormError('Spam submission detected.');
      return;
    }

    // 1. Full Legal Name validation
    if (!fullName.trim() || fullName.trim().length < 2) {
      setFormError('Please enter your full legal name (minimum 2 characters).');
      return;
    }

    // 2. Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    // 3. Indian Mobile Number validation (10 digits starting with 6-9)
    const cleanedMobile = mobile.replace(/[\s\-+()]/g, '');
    const phonePattern = /^(91)?[6-9]\d{9}$/;
    if (!phonePattern.test(cleanedMobile)) {
      setFormError('Please enter a valid 10-digit Indian mobile number (e.g. 9876543210).');
      return;
    }

    // 4. Education validation
    if (!education.trim() || education.trim().length < 2) {
      setFormError('Please provide your highest completed or ongoing education qualification.');
      return;
    }

    // 5. Skills validation (required when uploading a resume)
    if (resumeFile && (!skills.trim() || skills.trim().length < 2)) {
      setFormError('Please list at least one relevant skill or technical qualification.');
      return;
    }

    // 6. Mandatory Consent
    if (!consent) {
      setFormError('You must review and consent to candidate privacy terms and data retention policy before submitting.');
      return;
    }

    if (!job) return;

    setIsSubmitting(true);

    try {
      if (resumeFile) {
        // Phase 10 Multipart Submission with Resume
        const formData = new FormData();
        formData.append('jobId', job.id);
        formData.append('fullName', fullName.trim());
        formData.append('email', email.trim().toLowerCase());
        formData.append(
          'mobile',
          cleanedMobile.length === 12 && cleanedMobile.startsWith('91')
            ? cleanedMobile.slice(2)
            : cleanedMobile
        );
        formData.append('education', education.trim());
        formData.append('experienceYears', experienceYears);
        formData.append('skills', skills.trim());
        formData.append('resume', resumeFile);
        formData.append('consent', 'true');

        // Extra fields from config
        if (currentLocation.trim()) {
          formData.append('currentLocation', currentLocation.trim());
        }
        if (noticePeriodDays) {
          formData.append('noticePeriodDays', noticePeriodDays);
        }
        if (portfolioUrl.trim()) {
          formData.append('portfolioUrl', portfolioUrl.trim());
        }
        if (coverLetter.trim()) {
          formData.append('coverLetter', coverLetter.trim());
        }
        if (honeypot) {
          formData.append('hp_website', honeypot);
        }

        const res = await jobsApi.submitJobApplication(job.id, formData);

        if (!res.success) {
          setFormError(res.error || 'Failed to submit candidate application. Please try again.');
          return;
        }

        setSubmittedData({
          applicationReference:
            res.data?.applicationReference || `ZIMO-JOB-${new Date().getFullYear()}-000000`,
          jobTitle: job.title,
          company: job.company,
          message:
            res.data?.message ||
            'Your job application has been successfully submitted and registered for recruitment evaluation.',
        });
      } else {
        // Fallback / Phase 8 compatibility endpoint
        const res = await api.submitCareerApplication({
          jobId: job.id,
          jobTitle: job.title,
          division: job.company,
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: cleanedMobile,
          experienceYears: parseInt(experienceYears, 10) || 0,
          highestEducation: education.trim(),
          portfolioUrl: portfolioUrl.trim() || undefined,
          coverLetter: coverLetter.trim() || undefined,
        });

        if (!res.success) {
          setFormError(res.error || 'Failed to submit candidate application. Please try again.');
          return;
        }

        setSubmittedData({
          applicationReference: res.data?.applicationId || `APP-${Date.now()}`,
          jobTitle: job.title,
          company: job.company,
          message:
            res.data?.message ||
            res.message ||
            'Your application has been received by ZIMO Groups Human Resources. Thank you for your interest.',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network communication failure.';
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-24">
        <SEO title="Apply for Position | ZIMO Groups Careers" noIndex={true} />
        <LoadingState message="Loading position application portal..." />
      </div>
    );
  }

  if (errorMessage || !job) {
    return (
      <div className="py-24 px-4 max-w-lg mx-auto text-center space-y-5">
        <SEO title="Position Not Available | ZIMO Groups Careers" noIndex={true} />
        <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-heading font-bold text-gray-900">Position Not Available</h1>
        <p className="text-sm text-gray-600 leading-relaxed">
          {errorMessage || 'This position is currently closed, unpublished, or the application deadline has passed.'}
        </p>
        <div className="pt-2">
          <Link to="/careers">
            <Button variant="secondary">&larr; Return to Careers</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Confirmation Page (No unconfirmed promises)
  if (submittedData) {
    return (
      <div className="py-20 px-4 max-w-2xl mx-auto text-center space-y-7">
        <SEO title="Application Submitted | ZIMO Groups Careers" noIndex={true} />
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle className="w-8 h-8" />
        </div>

        <div className="space-y-3">
          <span
            id="job-application-reference-badge"
            className="text-xs font-mono font-bold bg-emerald-50 text-emerald-800 px-3.5 py-1.5 rounded-full border border-emerald-200"
          >
            Reference: {submittedData.applicationReference}
          </span>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-gray-900 mt-2">
            Application Submitted Successfully
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed max-w-lg mx-auto">
            {submittedData.message}
          </p>
        </div>

        {/* Position Details Card */}
        <div className="bg-surface-light p-5 rounded-2xl border border-border-light text-left text-xs text-gray-700 space-y-2">
          <p>
            <strong>Position:</strong> {submittedData.jobTitle} ({job.id})
          </p>
          <p>
            <strong>Division / Subsidiary:</strong> {submittedData.company} &middot; {job.department}
          </p>
          <p>
            <strong>Application Reference:</strong>{' '}
            <span className="font-mono font-bold text-brand-violet">{submittedData.applicationReference}</span>
          </p>
          <p>
            <strong>Data Retention:</strong> Stored for {SITE_CONFIG.careers.retentionPolicy.retentionDays} days in compliance with corporate candidate retention policies.
          </p>
        </div>

        {/* Next Steps (No unconfirmed promises) */}
        <div className="bg-blue-50/70 p-5 rounded-2xl border border-blue-200 text-left text-xs text-blue-900 space-y-2">
          <h2 className="text-sm font-bold text-blue-950 flex items-center gap-1.5">
            Next Steps in the Evaluation Process
          </h2>
          <p className="leading-relaxed">
            Our talent acquisition desk evaluates all received applications against verified position requirements. If your background and technical qualifications align with the role criteria, our recruitment coordinators will contact you directly via email regarding next steps.
          </p>
          <p className="text-[11px] text-blue-800 font-medium pt-1">
            Please retain your application reference number for any future recruitment inquiries.
          </p>
        </div>

        <div className="pt-3 flex flex-wrap justify-center gap-4">
          <Link to="/careers">
            <Button variant="secondary">&larr; View Other Positions</Button>
          </Link>
          <Link to="/">
            <Button variant="ghost">Return to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      <SEO
        title={`Apply for ${job.title.replace(/^\[(DEMO|TEST)(?:\s*-\s*[A-Z]+)?\]\s*/i, '')} | ZIMO Groups Careers`}
        description="Candidate employment application form for ZIMO Groups."
        noIndex={true}
      />
      <PageHero
        badge={job.company}
        title={`Apply: ${job.title.replace(/^\[(DEMO|TEST)(?:\s*-\s*[A-Z]+)?\]\s*/i, '')}`}
        subtitle={`Candidate application for ${job.department} &middot; Reference: ${job.id.replace(/^(?:DEMO|TEST)-/, '')}`}
        breadcrumb={[
          { label: 'Home', href: '/' },
          { label: 'Careers', href: '/careers' },
          { label: job.title.replace(/^\[(DEMO|TEST)(?:\s*-\s*[A-Z]+)?\]\s*/i, ''), href: `/careers/jobs/${job.id}` },
          { label: 'Apply', href: `/careers/jobs/${job.id}/apply` },
        ]}
      />

      <Section spacing="lg">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-gray-200 p-6 sm:p-10 shadow-2xs space-y-6">
          {formError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2.5"
            >
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Honeypot anti-spam field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="app-hp-website">Website Leave Blank</label>
              <input
                id="app-hp-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            {/* Read-Only Position Summary */}
            <div className="bg-surface-light p-4 rounded-xl border border-border-light text-xs space-y-1.5 text-gray-700">
              <p>
                <strong>Applying for:</strong> {job.title}
              </p>
              <p>
                <strong>Division / Subsidiary:</strong> {job.company} &middot; {job.department}
              </p>
              <p>
                <strong>Location:</strong> {job.location} ({job.workplaceType})
              </p>
              <p>
                <strong>Application Deadline:</strong> {job.applicationDeadline}
              </p>
              <p className="font-mono text-gray-500 pt-0.5">
                Reference ID: <strong>{job.id}</strong>
              </p>
              {job.requiredSkills && job.requiredSkills.length > 0 && (
                <div className="pt-2 border-t border-gray-200 mt-2">
                  <span className="text-[11px] font-semibold text-gray-500 block mb-1.5">
                    Target Qualifications & Skills:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {job.requiredSkills.map((sk) => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded bg-purple-50 text-brand-violet text-[11px] font-medium border border-purple-200"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 1. Full Name */}
            <div>
              <label htmlFor="app-full-name" className="block text-sm font-medium text-gray-700">
                Full Legal Name <span className="text-red-500">*</span>
              </label>
              <input
                id="app-full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Priya Sundaram"
                className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-brand-violet focus:border-brand-violet"
                disabled={isSubmitting}
              />
            </div>

            {/* 2. Email & Indian Mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="app-email" className="block text-sm font-medium text-gray-700">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  id="app-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@example.com"
                  className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-brand-violet focus:border-brand-violet"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label htmlFor="app-phone" className="block text-sm font-medium text-gray-700">
                  Mobile Number (India) <span className="text-red-500">*</span>
                </label>
                <input
                  id="app-phone"
                  data-testid="app-mobile"
                  name="mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="9876543210"
                  className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-brand-violet focus:border-brand-violet"
                  disabled={isSubmitting}
                />
                <span className="text-[11px] text-gray-500 mt-1 block">
                  10-digit Indian number without prefix
                </span>
              </div>
            </div>

            {/* 3. Education & Experience */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="app-edu" className="block text-sm font-medium text-gray-700">
                  Education Details <span className="text-red-500">*</span>
                </label>
                <input
                  id="app-edu"
                  data-testid="app-education"
                  name="education"
                  type="text"
                  required
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="e.g. B.Tech Computer Science, Anna Univ"
                  className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-brand-violet focus:border-brand-violet"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label htmlFor="app-exp" className="block text-sm font-medium text-gray-700">
                  Relevant Experience (Years) <span className="text-red-500">*</span>
                </label>
                <input
                  id="app-exp"
                  data-testid="app-experience"
                  name="experience"
                  type="number"
                  min="0"
                  max="40"
                  required
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-brand-violet focus:border-brand-violet"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* 4. Skills */}
            <div>
              <label htmlFor="app-skills" className="block text-sm font-medium text-gray-700">
                Skills & Technical Competencies <span className="text-red-500">*</span>
              </label>
              <input
                id="app-skills"
                type="text"
                required
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. TypeScript, React, PostgreSQL, Docker, DTCP Approvals"
                className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-brand-violet focus:border-brand-violet"
                disabled={isSubmitting}
              />
              <span className="text-[11px] text-gray-500 mt-1 block">
                Separate key skills and competencies with commas
              </span>
            </div>

            {/* 5. Resume Upload */}
            <div>
              <label htmlFor="app-resume-upload" className="block text-sm font-medium text-gray-700">
                Resume Document (PDF, DOC, DOCX) <span className="text-red-500">*</span>
              </label>
              <div className="mt-1.5 flex flex-col gap-2">
                {!resumeFile ? (
                  <label
                    htmlFor="app-resume-upload"
                    className="border-2 border-dashed border-gray-300 rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer hover:border-brand-violet hover:bg-surface-light transition-all text-center group"
                  >
                    <Upload className="w-8 h-8 text-gray-400 group-hover:text-brand-violet transition-colors mb-2" />
                    <span className="text-sm font-semibold text-gray-700 group-hover:text-brand-violet">
                      Select or drag & drop resume file
                    </span>
                    <span className="text-xs text-gray-500 mt-1">
                      PDF, DOC, or DOCX formats accepted (5MB maximum ceiling)
                    </span>
                    <input
                      id="app-resume-upload"
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleFileChange}
                      className="sr-only"
                      disabled={isSubmitting}
                    />
                  </label>
                ) : (
                  <div className="flex items-center justify-between p-3.5 bg-purple-50/60 rounded-xl border border-purple-200">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-brand-violet/10 text-brand-violet flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="text-xs text-left">
                        <p className="font-semibold text-gray-900 truncate max-w-xs">{resumeFile.name}</p>
                        <p className="text-gray-500">{(resumeFile.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      disabled={isSubmitting}
                      className="text-gray-400 hover:text-red-600 transition-colors p-1"
                      title="Remove uploaded resume"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 6. Owner-Approved Extra Fields (Configurable) */}
            <div className="pt-2 border-t border-gray-200 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Additional Candidate Details (Optional)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="app-location" className="block text-sm font-medium text-gray-700">
                    Current Location <span className="text-gray-400 text-xs">(City, State)</span>
                  </label>
                  <input
                    id="app-location"
                    type="text"
                    value={currentLocation}
                    onChange={(e) => setCurrentLocation(e.target.value)}
                    placeholder="e.g. Viluppuram, Tamil Nadu"
                    className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-brand-violet focus:border-brand-violet"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label htmlFor="app-notice-period" className="block text-sm font-medium text-gray-700">
                    Notice Period (Days)
                  </label>
                  <select
                    id="app-notice-period"
                    value={noticePeriodDays}
                    onChange={(e) => setNoticePeriodDays(e.target.value)}
                    className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-brand-violet focus:border-brand-violet"
                    disabled={isSubmitting}
                  >
                    <option value="0">Immediate / Available Now</option>
                    <option value="15">15 Days</option>
                    <option value="30">30 Days</option>
                    <option value="60">60 Days</option>
                    <option value="90">90 Days</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="app-portfolio" className="block text-sm font-medium text-gray-700">
                  Portfolio / LinkedIn / GitHub URL <span className="text-gray-400 text-xs">(Optional)</span>
                </label>
                <input
                  id="app-portfolio"
                  data-testid="app-portfolio-url"
                  name="portfolioUrl"
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/... or https://github.com/..."
                  className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-brand-violet focus:border-brand-violet"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label htmlFor="app-cover-letter" className="block text-sm font-medium text-gray-700">
                  Cover Note / Brief Statement of Interest <span className="text-gray-400 text-xs">(Optional)</span>
                </label>
                <textarea
                  id="app-cover-letter"
                  rows={3}
                  maxLength={1500}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Highlight key achievements and why your background fits this role at ZIMO Groups."
                  className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-brand-violet focus:border-brand-violet"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* 7. Privacy Notice & Data Retention Consent */}
            <div className="bg-surface-light p-4 sm:p-5 rounded-xl border border-border-light space-y-3">
              <div className="flex items-start">
                <input
                  id="app-consent"
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="h-4 w-4 text-brand-violet focus:ring-brand-violet border-gray-300 rounded mt-0.5"
                  disabled={isSubmitting}
                />
                <label htmlFor="app-consent" className="ml-3 block text-xs text-gray-700 leading-relaxed">
                  I certify that all information submitted is true and accurate. I consent to ZIMO Groups Human Resources
                  processing my candidate profile, contact information, and resume document strictly for recruitment
                  evaluation. <span className="text-red-500">*</span>
                </label>
              </div>

              <div className="text-[11px] text-gray-500 leading-normal pl-7 pt-1 border-t border-gray-200">
                <strong>Data Retention Policy:</strong> In accordance with the ZIMO Groups Data Retention Policy, candidate records and uploaded resumes are held securely for {SITE_CONFIG.careers.retentionPolicy.retentionDays} days solely for recruitment assessment and audit compliance, after which they are queued for automated purge. We do not sell or transfer applicant data to external parties.
              </div>
            </div>

            {/* 8. Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-gray-200">
              <Link to={`/careers/jobs/${job.id}`}>
                <Button type="button" variant="ghost" size="sm">
                  &larr; Back to Position Details
                </Button>
              </Link>

              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full sm:w-auto"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting Application...' : 'Submit Application'}
              </Button>
            </div>
          </form>
        </div>
      </Section>
    </div>
  );
};

export default JobApply;
