import React, { useState, useEffect } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, AlertCircle, Upload, FileText, Sparkles } from 'lucide-react';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { Button } from '../components/common/Button';
import { LoadingState } from '../components/common/LoadingState';
import { SEO } from '../components/common/SEO';
import { internshipsApi } from '../api/internships';
import type { InternshipListing } from '../../../shared/types';

export const InternshipApply: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const typeParam = searchParams.get('type');
  const initialType =
    typeParam === 'unpaid'
      ? 'unpaid_internship'
      : typeParam === 'course'
      ? 'course'
      : 'paid_internship';

  const [internship, setInternship] = useState<InternshipListing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form Fields
  const [programType, setProgramType] = useState<'paid_internship' | 'unpaid_internship' | 'course'>(initialType);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [degree, setDegree] = useState('');
  const [department, setDepartment] = useState('');
  const [institution, setInstitution] = useState('');
  const [graduationYear, setGraduationYear] = useState('2026');
  const [skills, setSkills] = useState('');
  const [queries, setQueries] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [hpWebsite, setHpWebsite] = useState('');

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedData, setSubmittedData] = useState<{
    applicationReference: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    const fetchInternship = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const res = await internshipsApi.getInternshipById(id);
        if (res.success && res.data) {
          setInternship(res.data);
        } else {
          setErrorMessage(`Internship opening "${id}" was not found or has closed.`);
        }
      } catch {
        setErrorMessage('Failed to connect to internship service.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchInternship();
  }, [id]);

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

    if (!fullName.trim() || fullName.trim().length < 2) {
      setFormError('Please enter your full legal name (minimum 2 characters).');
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

    if (!degree.trim()) {
      setFormError('Please provide your degree or ongoing academic qualification.');
      return;
    }

    if (!institution.trim()) {
      setFormError('Please provide your college or university name.');
      return;
    }

    if (!skills.trim()) {
      setFormError('Please specify at least one relevant skill or coursework area.');
      return;
    }

    if (portfolioUrl.trim()) {
      try {
        new URL(portfolioUrl.trim());
      } catch {
        setFormError('Please provide a valid URL for your portfolio or LinkedIn profile.');
        return;
      }
    }

    if (!resumeFile) {
      setFormError('Please upload your resume document (.pdf, .doc, or .docx).');
      return;
    }

    if (!consent) {
      setFormError('You must review and consent to the candidate privacy terms before submitting.');
      return;
    }

    if (!internship) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('internshipId', internship.id);
      formData.append('fullName', fullName.trim());
      formData.append('email', email.trim().toLowerCase());
      formData.append('mobile', cleanedMobile);
      formData.append('degree', degree.trim());
      formData.append('institution', institution.trim());
      formData.append('graduationYear', graduationYear);
      formData.append('skills', skills.trim());
      formData.append('programType', programType);
      formData.append('selectedTrack', internship.title);
      if (department.trim()) {
        formData.append('department', department.trim());
      }
      if (queries.trim()) {
        formData.append('queries', queries.trim());
      }
      if (portfolioUrl.trim()) {
        formData.append('portfolioUrl', portfolioUrl.trim());
      }
      formData.append('consent', 'true');
      if (hpWebsite) {
        formData.append('hp_website', hpWebsite);
      }
      formData.append('resume', resumeFile);

      const res = await internshipsApi.submitApplication(formData);

      if (!res.success) {
        setFormError(res.error || 'Failed to submit internship application. Please try again.');
        return;
      }

      setSubmittedData({
        applicationReference:
          res.data?.applicationReference || `INT-APP-${Date.now()}`,
        message:
          res.message ||
          'Your internship application has been successfully received and archived for HR evaluation.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network communication error.';
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-24">
        <SEO title="Apply for Internship | ZIMO Groups Internships" noIndex={true} />
        <LoadingState message="Loading internship application portal..." />
      </div>
    );
  }

  if (errorMessage || !internship) {
    return (
      <div className="py-20 px-4 max-w-lg mx-auto text-center space-y-4">
        <SEO title="Application Unavailable | ZIMO Groups Internships" noIndex={true} />
        <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
        <h1 className="text-xl font-bold text-gray-900">Application Unavailable</h1>
        <p className="text-sm text-gray-600">{errorMessage}</p>
        <Link to="/careers/internships">
          <Button variant="secondary">&larr; Return to Internships</Button>
        </Link>
      </div>
    );
  }

  if (submittedData) {
    return (
      <div className="py-20 px-4 max-w-2xl mx-auto text-center space-y-6">
        <SEO title="Internship Application Submitted | ZIMO Groups" noIndex={true} />
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span
            id="internship-application-reference-badge"
            className="text-xs font-mono font-bold bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full border border-emerald-200"
          >
            Reference: {submittedData.applicationReference}
          </span>
          <h1 className="text-2xl font-heading font-bold text-gray-900 mt-2">
            Internship Application Submitted Successfully
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed max-w-md mx-auto">
            {submittedData.message}
          </p>
        </div>

        <div className="bg-surface-light p-4 rounded-xl border border-border-light text-left text-xs text-gray-700 max-w-md mx-auto space-y-1.5">
          <p>
            <strong>Track:</strong> {internship.title}
          </p>
          <p>
            <strong>Division:</strong> {internship.division}
          </p>
          <p>
            <strong>Applicant:</strong> {fullName} ({email})
          </p>
          <p>
            <strong>Initial HR Status:</strong> <span className="font-semibold text-brand-violet">Submitted</span>
          </p>
          <p className="text-gray-600 text-[11px] pt-1">
            Our talent acquisition team will review your application and resume. Keep your reference ID for all correspondence.
          </p>
        </div>

        <div className="pt-2 flex justify-center gap-4">
          <Link to="/careers/internships">
            <Button variant="secondary">&larr; View Other Tracks</Button>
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
        title={`Apply for ${internship.title} | ZIMO Groups Internships`}
        description="Candidate student internship application portal."
        noIndex={true}
      />
      <PageHero
        badge={internship.division}
        title={`Apply: ${internship.title}`}
        subtitle={`Student application for ${internship.division} · Ref: ${internship.id.replace(/^(?:DEMO|TEST)-/, '')}`}
        breadcrumb={[
          { label: 'Home', href: '/' },
          { label: 'Careers', href: '/careers' },
          { label: 'Internships', href: '/careers/internships' },
          { label: internship.title, href: `/careers/internships/${internship.id}` },
          { label: 'Apply', href: `/careers/internships/${internship.id}/apply` },
        ]}
      />

      <Section spacing="lg">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-gray-200 p-6 sm:p-10 shadow-2xs space-y-6">
          {formError && (
            <div
              role="alert"
              className="p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2"
            >
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Honeypot field (hidden from human users) */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="internship-hp-website">Leave this field blank</label>
              <input
                id="internship-hp-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={hpWebsite}
                onChange={(e) => setHpWebsite(e.target.value)}
              />
            </div>

            {/* Read-Only Prefilled Internship Info */}
            <div className="bg-surface-light p-4 rounded-xl border border-border-light text-xs space-y-1.5 text-gray-700">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-gray-900 text-sm">{internship.title}</span>
                <span className="text-[10px] font-mono text-gray-600 bg-white px-2 py-0.5 rounded border border-gray-200">
                  Ref: {internship.id.replace(/^(?:DEMO|TEST)-/, '')}
                </span>
              </div>
              <p>
                <strong>Division:</strong> {internship.division} &middot; {internship.duration} ({internship.workMode})
              </p>
              <p>
                <strong>Location:</strong> {internship.location}
              </p>
            </div>

            {/* Program Type Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider">
                Select Enrollment Option <span className="text-red-500">*</span>
              </label>
              {internship.categoryType === 'course' ? (
                <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="font-bold text-blue-900 text-sm">Course Certification Fee: ₹899</span>
                    <p className="text-xs text-blue-700">Standard fee for everyone &middot; Project evaluation &amp; certificate</p>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-blue-600 text-white">
                    Standard Fee
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setProgramType('paid_internship')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      programType === 'paid_internship'
                        ? 'border-brand-violet bg-purple-50 ring-2 ring-brand-violet/20'
                        : 'border-gray-200 bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-900">Paid Mentored Track</span>
                      <Sparkles className="w-3.5 h-3.5 text-brand-violet" />
                    </div>
                    <span className="text-base font-extrabold text-brand-violet mt-1">₹1,299</span>
                    <span className="text-[11px] text-gray-500 mt-0.5">Live project guidance &amp; code reviews</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setProgramType('unpaid_internship')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      programType === 'unpaid_internship'
                        ? 'border-brand-violet bg-purple-50 ring-2 ring-brand-violet/20'
                        : 'border-gray-200 bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-900">Unpaid Internship</span>
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <span className="text-base font-extrabold text-emerald-700 mt-1">Free</span>
                    <span className="text-[11px] text-gray-500 mt-0.5">Self-paced milestone completion</span>
                  </button>
                </div>
              )}
            </div>

            {/* Candidate Name */}
            <div>
              <label htmlFor="int-full-name" className="block text-sm font-medium text-gray-700">
                Full Legal Name <span className="text-red-500">*</span>
              </label>
              <input
                id="int-full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ananya Raman"
                className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-primary focus:border-primary"
                disabled={isSubmitting}
              />
            </div>

            {/* Email & Mobile */}
            <div className="grid grid-cols-1 sm-wide:grid-cols-2 gap-4">
              <div>
                <label htmlFor="int-email" className="block text-sm font-medium text-gray-700">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  id="int-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ananya@example.com"
                  className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-primary focus:border-primary"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label htmlFor="int-mobile" className="block text-sm font-medium text-gray-700">
                  Mobile Number (India) <span className="text-red-500">*</span>
                </label>
                <input
                  id="int-mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="9876543210"
                  className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-primary focus:border-primary"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Education Details: Degree, Institution, Graduation Year */}
            <div className="space-y-4 pt-1">
              <h2 className="text-xs font-mono uppercase tracking-wider text-gray-500 font-bold">
                Education &amp; Academic Qualifications
              </h2>

              <div className="grid grid-cols-1 sm-wide:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="int-degree" className="block text-sm font-medium text-gray-700">
                    Degree / Program of Study <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="int-degree"
                    type="text"
                    required
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    placeholder="e.g. B.Tech CS, B.Com, Civil Engg, MBA"
                    className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-primary focus:border-primary"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label htmlFor="int-grad-year" className="block text-sm font-medium text-gray-700">
                    Expected Graduation Year <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="int-grad-year"
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-primary focus:border-primary bg-white text-gray-700"
                    disabled={isSubmitting}
                  >
                    <option value="2024">2024 (Recent Graduate)</option>
                    <option value="2025">2025 (Final Year)</option>
                    <option value="2026">2026 (Pre-Final Year)</option>
                    <option value="2027">2027</option>
                    <option value="2028">2028</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm-wide:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="int-institution" className="block text-sm font-medium text-gray-700">
                    College / University Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="int-institution"
                    type="text"
                    required
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="e.g. Anna University, Madras University"
                    className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-primary focus:border-primary"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label htmlFor="int-department" className="block text-sm font-medium text-gray-700">
                    Department / Branch <span className="text-gray-600 text-xs">(Optional)</span>
                  </label>
                  <input
                    id="int-department"
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g. Information Technology / CSE / ECE"
                    className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-primary focus:border-primary"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            {/* Key Skills */}
            <div>
              <label htmlFor="int-skills" className="block text-sm font-medium text-gray-700">
                Technical &amp; Operational Skills <span className="text-red-500">*</span>
              </label>
              <input
                id="int-skills"
                type="text"
                required
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. Python, React, TypeScript, Prompting, SEO, Java"
                className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-primary focus:border-primary"
                disabled={isSubmitting}
              />
              <p className="text-[11px] text-gray-600 mt-1">Separate individual skills with commas.</p>
            </div>

            {/* Formal Information Queries */}
            <div>
              <label htmlFor="int-queries" className="block text-sm font-medium text-gray-700">
                Student Information Queries / Specific Learning Goals <span className="text-gray-600 text-xs">(Optional)</span>
              </label>
              <textarea
                id="int-queries"
                rows={3}
                value={queries}
                onChange={(e) => setQueries(e.target.value)}
                placeholder="Enter any questions regarding schedule, curriculum, projects, or specific technical topics you would like to explore..."
                className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-primary focus:border-primary"
                disabled={isSubmitting}
              />
            </div>

            {/* Optional Portfolio / LinkedIn */}
            <div>
              <label htmlFor="int-portfolio" className="block text-sm font-medium text-gray-700">
                Portfolio, LinkedIn, or GitHub URL <span className="text-gray-600 text-xs">(Optional)</span>
              </label>
              <input
                id="int-portfolio"
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://linkedin.com/in/... or https://github.com/..."
                className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm shadow-2xs focus:ring-primary focus:border-primary"
                disabled={isSubmitting}
              />
            </div>

            {/* Resume Upload (PDF / DOC / DOCX with 5MB ceiling) */}
            <div>
              <label htmlFor="int-resume-upload" className="block text-sm font-medium text-gray-700 mb-1">
                Upload Resume / CV (.pdf, .doc, .docx) <span className="text-red-500">*</span>
              </label>

              <div className="mt-1 border-2 border-dashed border-gray-300 rounded-xl p-5 text-center hover:border-brand-violet transition-colors bg-surface-light">
                <input
                  id="int-resume-upload"
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFileChange}
                  className="sr-only"
                  disabled={isSubmitting}
                />
                <label
                  htmlFor="int-resume-upload"
                  className="cursor-pointer flex flex-col items-center justify-center space-y-2"
                >
                  {resumeFile ? (
                    <div className="flex items-center gap-2 text-brand-violet font-semibold text-sm">
                      <FileText className="w-5 h-5 text-brand-violet" />
                      <span>{resumeFile.name} ({(resumeFile.size / 1024).toFixed(1)} KB)</span>
                    </div>
                  ) : (
                    <>
                      <div className="w-10 h-10 rounded-full bg-purple-50 text-brand-violet flex items-center justify-center">
                        <Upload className="w-5 h-5" />
                      </div>
                      <span className="text-sm font-semibold text-brand-violet">
                        Click to select resume document
                      </span>
                      <span className="text-xs text-gray-600">
                        PDF, Word (.docx) or legacy Word (.doc) up to 5MB
                      </span>
                    </>
                  )}
                </label>
              </div>
            </div>

            {/* Privacy Consent */}
            <div className="bg-surface-light p-4 rounded-lg border border-border-light">
              <div className="flex items-start">
                <input
                  id="int-consent"
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded mt-0.5"
                  disabled={isSubmitting}
                />
                <label htmlFor="int-consent" className="ml-3 block text-xs text-gray-600 leading-relaxed">
                  I certify that all information submitted is true and accurate. I consent to ZIMO Groups Human Resources
                  processing my candidate profile and resume strictly for student internship evaluation purposes in accordance with
                  our privacy standards. <span className="text-red-500">*</span>
                </label>
              </div>
            </div>

            {/* Submit & Back Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <Link to={`/careers/internships/${internship.id}`}>
                <Button type="button" variant="ghost" size="sm">
                  &larr; Back to Track Details
                </Button>
              </Link>

              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full sm:w-auto"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting Application...' : 'Submit Internship Application'}
              </Button>
            </div>
          </form>
        </div>
      </Section>
    </div>
  );
};

export default InternshipApply;

