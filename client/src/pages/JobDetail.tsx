import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  AlertCircle,
} from 'lucide-react';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { Button } from '../components/common/Button';
import { LoadingState } from '../components/common/LoadingState';
import { SEO } from '../components/common/SEO';
import { jobsApi } from '../api/jobs';
import type { JobOpening } from '../../../shared/types';
import { DEMO_JOBS } from '../config/demoData';

export const JobDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobOpening | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
          // Check local demo jobs for fallback / offline test
          const found = (DEMO_JOBS as unknown as JobOpening[]).find(
            (j) => j.id.toLowerCase() === id.toLowerCase()
          );

          const today = new Date().toISOString().split('T')[0];
          if (
            found &&
            found.status === 'published' &&
            (!found.applicationDeadline || found.applicationDeadline >= today)
          ) {
            setJob(found);
          } else {
            setErrorMessage(res.error || `Job opening "${id}" was not found or is no longer accepting applications.`);
          }
        }
      } catch {
        setErrorMessage('Failed to connect to job openings service.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  if (isLoading) {
    return (
      <div className="py-24">
        <LoadingState message="Loading position specifications..." />
      </div>
    );
  }

  if (errorMessage || !job) {
    return (
      <div className="py-20 px-4 max-w-2xl mx-auto text-center space-y-6">
        <SEO
          title="Position Not Available | ZIMO Groups Careers"
          description="ZIMO Groups does not currently offer lateral job openings. Explore verified student internships and certification courses."
          canonicalPath="/careers/internships"
          noIndex={true}
        />
        <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-heading font-bold text-gray-900">
            Position Not Available
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed max-w-md mx-auto">
            {errorMessage || 'This position is either in draft status, closed, or its application deadline has passed.'}
          </p>
        </div>
        <div>
          <Link to="/careers">
            <Button variant="secondary" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Active Positions
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const displayTitle = job.title.replace(/^\[(DEMO|TEST)(?:\s*-\s*[A-Z]+)?\]\s*/i, '');
  const displaySummary = job.summary.replace(
    /^\[(DEMO|TEST)(?:\s*(?:OPENING|INTERNSHIP|EXPIRED|DRAFT|CLOSED))?\]\s*/i,
    ''
  );

  return (
    <div className="space-y-0">
      <SEO
        title={`${displayTitle} | Notice | ZIMO Groups`}
        description="ZIMO Groups currently provides verified student internships and certification courses."
        canonicalPath={`/careers/jobs/${job.id}`}
        noIndex={true}
      />
      {/* 1. Page Hero with Single H1 for the Job Title */}
      <PageHero
        badge={job.company}
        title={displayTitle}
        subtitle={`${job.department} · ${job.location} (${job.workplaceType})`}
        breadcrumb={[
          { label: 'Home', href: '/' },
          { label: 'Careers', href: '/careers' },
          { label: displayTitle, href: `/careers/jobs/${job.id}` },
        ]}
        actions={
          <Link to={`/careers/jobs/${job.id}/apply`}>
            <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Apply for this Position
            </Button>
          </Link>
        }
      />

      {/* Notice Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 mb-2">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-amber-950">Company Hiring Notice: Internships &amp; Courses Only</span>
            <p className="mt-0.5 leading-relaxed">
              ZIMO Groups does not currently offer regular lateral job openings. We exclusively provide structured student internships and certification courses. Visit our <Link to="/careers/internships" className="font-bold underline text-amber-950">Internships &amp; Courses Portal &rarr;</Link>
            </p>
          </div>
        </div>
      </div>

      {/* Main Specifications Section */}
      <Section spacing="lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Full Specifications */}
          <div className="lg:col-span-8 space-y-8">
            {/* Overview Card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-2xs space-y-4">
              <h2 className="text-lg font-bold text-gray-900">Position Overview</h2>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                {displaySummary}
              </p>
            </div>

            {/* Responsibilities */}
            {job.responsibilities && job.responsibilities.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-2xs space-y-4">
                <h2 className="text-lg font-bold text-gray-900">Core Responsibilities</h2>
                <ul className="space-y-2.5 text-sm text-gray-700">
                  {job.responsibilities.map((resp, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-brand-violet shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{resp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Qualifications & Requirements */}
            {job.qualifications && job.qualifications.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-2xs space-y-4">
                <h2 className="text-lg font-bold text-gray-900">Qualifications &amp; Eligibility</h2>
                <ul className="space-y-2.5 text-sm text-gray-700">
                  {job.qualifications.map((qual, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="text-brand-violet font-bold text-sm">&bull;</span>
                      <span className="leading-relaxed">{qual}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Required Skills */}
            {job.requiredSkills && job.requiredSkills.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-2xs space-y-4">
                <h2 className="text-lg font-bold text-gray-900">Required Technical &amp; Operational Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-purple-50 text-brand-violet rounded-lg border border-purple-200 text-xs font-semibold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Key Details Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-2xs space-y-6">
              <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
                Role Summary
              </h2>

              <div className="space-y-4 text-xs">
                <div>
                  <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                    Company / Subsidiary
                  </span>
                  <span className="font-semibold text-gray-900 text-sm">{job.company}</span>
                </div>

                <div>
                  <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                    Department
                  </span>
                  <span className="font-semibold text-gray-900">{job.department}</span>
                </div>

                <div>
                  <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                    Employment Type
                  </span>
                  <span className="font-semibold text-gray-900">{job.employmentType}</span>
                </div>

                <div>
                  <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                    Location &amp; Arrangement
                  </span>
                  <span className="font-semibold text-gray-900">
                    {job.location} ({job.workplaceType})
                  </span>
                </div>

                <div>
                  <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                    Experience Required
                  </span>
                  <span className="font-semibold text-gray-900">{job.experience}</span>
                </div>

                <div>
                  <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                    Application Deadline
                  </span>
                  <span className="font-bold text-primary text-sm">{job.applicationDeadline}</span>
                </div>

                {job.salary && (
                  <div>
                    <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                      Compensation
                    </span>
                    <span className="text-gray-700 italic">{job.salary}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-100 space-y-3">
                <Link to={`/careers/jobs/${job.id}/apply`} className="block">
                  <Button variant="primary" size="md" className="w-full justify-center">
                    Apply for this Position &rarr;
                  </Button>
                </Link>

                <Link to="/careers" className="block">
                  <Button variant="ghost" size="sm" className="w-full justify-center text-xs">
                    &larr; Return to All Openings
                  </Button>
                </Link>
              </div>
            </div>

            {/* Anti-Fabrication Notice */}
            <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
              <strong>ZIMO Integrity Policy:</strong> All job requirements and deadlines are strictly governed. No
              recruitment fees are ever charged to candidates.
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
};

export default JobDetail;
