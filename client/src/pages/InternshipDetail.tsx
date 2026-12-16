import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { Button } from '../components/common/Button';
import { LoadingState } from '../components/common/LoadingState';
import { SEO } from '../components/common/SEO';
import { internshipsApi } from '../api/internships';
import type { InternshipListing } from '../../../shared/types';
import {
  buildBreadcrumbSchema,
  buildInternshipOrCourseSchema,
  resolveSiteOrigin,
} from '../utils/seoSchemas';

export const InternshipDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [internship, setInternship] = useState<InternshipListing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchInternship = async () => {
      if (!id) return;
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const res = await internshipsApi.getInternshipById(id);
        if (res.success && res.data) {
          setInternship(res.data);
        } else {
          setErrorMessage(
            res.error || `Internship opening "${id}" was not found or is no longer accepting applications.`
          );
        }
      } catch {
        setErrorMessage('Failed to connect to internship service.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchInternship();
  }, [id]);

  if (isLoading) {
    return (
      <div className="py-24">
        <LoadingState message="Loading internship specifications..." />
      </div>
    );
  }

  if (errorMessage || !internship) {
    return (
      <div className="py-20 px-4 max-w-2xl mx-auto text-center space-y-6">
        <SEO
          title="Internship Opening Unavailable | ZIMO Groups"
          description="This internship or course is closed or no longer accepting applications."
          canonicalPath={id ? `/careers/internships/${id}` : '/careers/internships'}
          noIndex={true}
        />
        <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-heading font-bold text-gray-900">
            Internship Opening Unavailable
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed max-w-md mx-auto">
            {errorMessage || 'This internship is either closed or its application deadline has passed.'}
          </p>
        </div>
        <div>
          <Link to="/careers/internships">
            <Button variant="secondary" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Available Internships
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const origin = resolveSiteOrigin();
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'Careers', href: '/careers' },
    { label: 'Internships & Courses', href: '/careers/internships' },
    { label: internship.title, href: `/careers/internships/${internship.id}` },
  ];

  return (
    <div className="space-y-0">
      <SEO
        title={`${internship.title} | ${internship.division}`}
        description={`${internship.title} track (${internship.duration}, ${internship.workMode}) with ${internship.division}. ${internship.summary}`}
        canonicalPath={`/careers/internships/${internship.id}`}
        noIndex={Boolean(internship.isDemo)}
        schema={[
          buildInternshipOrCourseSchema(internship, origin),
          buildBreadcrumbSchema(breadcrumbItems, origin, `/careers/internships/${internship.id}`),
        ]}
      />
      {/* 1. Page Hero with Single H1 */}
      <PageHero
        badge={internship.division}
        title={internship.title}
        subtitle={`${internship.duration} · ${internship.location} (${internship.workMode})`}
        breadcrumb={breadcrumbItems}
        actions={
          <Link to={`/careers/internships/${internship.id}/apply`}>
            <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Apply for this Internship
            </Button>
          </Link>
        }
      />

      {/* Main Specifications Section */}
      <Section spacing="lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Specifications & Learning Scope */}
          <div className="lg:col-span-8 space-y-8">
            {/* Overview Card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-2xs space-y-4">
              <h2 className="text-lg font-bold text-gray-900">Program Overview</h2>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                {internship.summary}
              </p>
            </div>

            {/* Responsibilities */}
            {internship.responsibilities && internship.responsibilities.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-2xs space-y-4">
                <h2 className="text-lg font-bold text-gray-900">Key Learning &amp; Project Responsibilities</h2>
                <ul className="space-y-2.5 text-sm text-gray-700">
                  {internship.responsibilities.map((resp, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-brand-violet shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{resp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Eligibility Criteria */}
            {internship.eligibility && internship.eligibility.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-2xs space-y-4">
                <h2 className="text-lg font-bold text-gray-900">Eligibility &amp; Academic Requirements</h2>
                <ul className="space-y-2.5 text-sm text-gray-700">
                  {internship.eligibility.map((crit, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="text-brand-violet font-bold text-sm">&bull;</span>
                      <span className="leading-relaxed">{crit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Required Skills */}
            {internship.requiredSkills && internship.requiredSkills.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-2xs space-y-4">
                <h2 className="text-lg font-bold text-gray-900">Relevant Technical &amp; Operational Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {internship.requiredSkills.map((skill, idx) => (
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
                Internship Summary
              </h2>

              <div className="space-y-4 text-xs">
                <div>
                  <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                    Internship Reference ID
                  </span>
                  <span className="font-mono font-bold text-gray-900 text-sm">{internship.id}</span>
                </div>

                <div>
                  <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                    Operating Division
                  </span>
                  <span className="font-semibold text-gray-900 text-sm">{internship.division}</span>
                </div>

                <div>
                  <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                    Duration &amp; Arrangement
                  </span>
                  <span className="font-semibold text-gray-900">
                    {internship.duration} ({internship.workMode})
                  </span>
                </div>

                <div>
                  <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                    Location
                  </span>
                  <span className="font-semibold text-gray-900">{internship.location}</span>
                </div>

                <div>
                  <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                    Learning Stipend
                  </span>
                  <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">
                    {internship.stipend || '[Stipend to be confirmed upon selection]'}
                  </span>
                </div>

                <div>
                  <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                    Application Deadline
                  </span>
                  <span className="font-bold text-primary text-sm">{internship.deadline}</span>
                </div>

                <div>
                  <span className="text-gray-600 block uppercase font-mono tracking-wider text-[10px]">
                    Availability Status
                  </span>
                  <span className="font-bold text-gray-900 uppercase tracking-wide text-xs">
                    {internship.status}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 space-y-3">
                <Link to={`/careers/internships/${internship.id}/apply`} className="block">
                  <Button variant="primary" size="md" className="w-full justify-center">
                    Apply for this Internship &rarr;
                  </Button>
                </Link>

                <Link to="/careers/internships" className="block">
                  <Button variant="ghost" size="sm" className="w-full justify-center text-xs">
                    &larr; Return to All Internships
                  </Button>
                </Link>
              </div>
            </div>

            {/* Anti-Fabrication Notice */}
            <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
              <strong>ZIMO Commitment:</strong> Zero recruitment or training fees are ever requested.
              Stipends are provided directly through corporate accounts.
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
};

export default InternshipDetail;

