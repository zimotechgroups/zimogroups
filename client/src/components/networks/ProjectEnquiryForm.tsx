import React, { useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../../api/client';
import { Button } from '../common/Button';

interface ProjectEnquiryFormProps {
  serviceOptions: Array<{ id: string; title: string; category: string }>;
  defaultService?: string;
}

export const ProjectEnquiryForm: React.FC<ProjectEnquiryFormProps> = ({
  serviceOptions,
  defaultService,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [serviceOfInterest, setServiceOfInterest] = useState(
    defaultService || serviceOptions[0]?.title || 'Website Development'
  );
  const [projectDescription, setProjectDescription] = useState('');
  const [consent, setConsent] = useState(false);
  const [hpWebsite, setHpWebsite] = useState('');

  // States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    enquiryId: string;
    message: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Client-side validations
    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMessage('Please provide your full legal or professional name (minimum 2 characters).');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setErrorMessage('Please provide a valid corporate or professional email address.');
      return;
    }

    if (!projectDescription.trim() || projectDescription.trim().length < 10) {
      setErrorMessage('Please provide a project description of at least 10 characters.');
      return;
    }

    if (!consent) {
      setErrorMessage('You must review and consent to the privacy terms prior to submission.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.submitProjectEnquiry({
        fullName: fullName.trim(),
        email: email.trim(),
        organization: organization.trim() || undefined,
        serviceOfInterest,
        projectDescription: projectDescription.trim(),
        consent,
        hp_website: hpWebsite || undefined,
      });

      if (!res.success) {
        setErrorMessage(res.error || 'Failed to register your project enquiry. Please try again.');
        return;
      }

      const enquiryId =
        res.data?.enquiryId ||
        (res as unknown as { enquiryId?: string }).enquiryId ||
        'NET-ENQ-RECORDED';
      const message =
        res.data?.message ||
        res.message ||
        'Your project enquiry has been successfully registered.';

      setSuccessData({
        enquiryId,
        message,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error communicating with enquiry server.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFullName('');
    setEmail('');
    setOrganization('');
    setProjectDescription('');
    setConsent(false);
    setHpWebsite('');
    setErrorMessage(null);
    setSuccessData(null);
  };

  if (successData) {
    return (
      <div
        className="bg-white rounded-2xl border border-emerald-200 p-8 shadow-sm text-center space-y-5"
        role="status"
        aria-live="polite"
      >
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Enquiry Reference: {successData.enquiryId}
          </span>
          <h3 className="text-2xl font-heading font-bold text-gray-900 mt-3">
            Project Scoping Registered
          </h3>
          <p className="text-sm text-gray-600 max-w-lg mx-auto mt-2 leading-relaxed">
            {successData.message}
          </p>
        </div>

        <div className="bg-surface-light rounded-lg p-4 max-w-md mx-auto text-left text-xs text-gray-700 space-y-1.5 border border-border-light">
          <p>
            <strong>Service Category:</strong> {serviceOfInterest}
          </p>
          <p>
            <strong>Contact:</strong> {fullName} ({email})
          </p>
          {organization && (
            <p>
              <strong>Organization:</strong> {organization}
            </p>
          )}
          <p className="text-gray-400 text-[11px] pt-1">
            Logged into ZIMO Networks technical evaluation queue.
          </p>
        </div>

        <div className="pt-2">
          <Button variant="secondary" onClick={handleReset}>
            Submit Another Project Requirement
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-10">
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {errorMessage && (
          <div
            role="alert"
            className="p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2"
          >
            <svg className="w-5 h-5 text-red-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Honeypot Spam Trap (Hidden from real users) */}
        <div style={{ display: 'none' }} aria-hidden="true">
          <label htmlFor="project-hp-website">Do not fill this field</label>
          <input
            id="project-hp-website"
            type="text"
            name="hp_website"
            tabIndex={-1}
            autoComplete="off"
            value={hpWebsite}
            onChange={(e) => setHpWebsite(e.target.value)}
          />
        </div>

        {/* Row 1: Name and Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label htmlFor="project-full-name" className="block text-sm font-medium text-gray-700">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              id="project-full-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg shadow-2xs text-sm focus:ring-primary focus:border-primary"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label htmlFor="project-email" className="block text-sm font-medium text-gray-700">
              Corporate / Work Email <span className="text-red-500">*</span>
            </label>
            <input
              id="project-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg shadow-2xs text-sm focus:ring-primary focus:border-primary"
              disabled={isSubmitting}
            />
          </div>
        </div>

        {/* Row 2: Organization and Service of Interest */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label htmlFor="project-org" className="block text-sm font-medium text-gray-700">
              Organization / Company Name <span className="text-gray-400 text-xs font-normal">(Optional)</span>
            </label>
            <input
              id="project-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="e.g. Acme Enterprises Ltd."
              className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg shadow-2xs text-sm focus:ring-primary focus:border-primary"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label htmlFor="project-service" className="block text-sm font-medium text-gray-700">
              Service of Interest <span className="text-red-500">*</span>
            </label>
            <select
              id="project-service"
              required
              value={serviceOfInterest}
              onChange={(e) => setServiceOfInterest(e.target.value)}
              className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg shadow-2xs text-sm focus:ring-primary focus:border-primary bg-white"
              disabled={isSubmitting}
            >
              {serviceOptions.map((opt) => (
                <option key={opt.id} value={opt.title}>
                  {opt.title} ({opt.category})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Project Description */}
        <div>
          <div className="flex justify-between items-center">
            <label htmlFor="project-desc" className="block text-sm font-medium text-gray-700">
              Project Description &amp; Technical Requirements <span className="text-red-500">*</span>
            </label>
            <span className="text-xs text-gray-400">{projectDescription.length} / 2000</span>
          </div>
          <textarea
            id="project-desc"
            required
            rows={4}
            maxLength={2000}
            value={projectDescription}
            onChange={(e) => setProjectDescription(e.target.value)}
            placeholder="Please summarize your technical requirements, intended target users, platforms, integration points, or business constraints (minimum 10 characters)."
            className="mt-1 block w-full px-3.5 py-2.5 border border-gray-300 rounded-lg shadow-2xs text-sm focus:ring-primary focus:border-primary"
            disabled={isSubmitting}
          />
        </div>

        {/* Privacy Notice & Consent Checkbox */}
        <div className="bg-surface-light p-4 rounded-lg border border-border-light">
          <div className="flex items-start">
            <input
              id="project-consent"
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded mt-0.5"
              disabled={isSubmitting}
            />
            <label htmlFor="project-consent" className="ml-3 block text-xs text-gray-600 leading-relaxed">
              I consent to ZIMO Networks collecting and processing my contact details and technical specifications
              strictly for preliminary engineering review. I acknowledge that all proposed capabilities are evaluated
              on technical feasibility and no delivery dates or costs are guaranteed prior to formal contract signing.{' '}
              <span className="text-red-500">*</span>
            </label>
          </div>
        </div>

        {/* Submission Button */}
        <div>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full sm:w-auto justify-center"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Registering Technical Scoping...' : 'Submit Project Enquiry'}
          </Button>
          <p className="text-[11px] text-gray-400 mt-2">
            Protected by server-side input validation and sliding-window rate limiting.
          </p>
        </div>
      </form>
    </div>
  );
};

export default ProjectEnquiryForm;
