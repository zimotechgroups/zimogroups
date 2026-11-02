import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  GraduationCap,
  AlertCircle,
} from 'lucide-react';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { SectionHeading } from '../components/common/SectionHeading';
import { Button } from '../components/common/Button';
import { LoadingState } from '../components/common/LoadingState';
import { EmptyState } from '../components/common/EmptyState';
import { JobCard } from '../components/careers/JobCard';
import { JobFilters } from '../components/careers/JobFilters';
import { SEO } from '../components/common/SEO';
import { careersPageContent } from '../config/content';
import { jobsApi } from '../api/jobs';
import type { JobOpening } from '../../../shared/types';
import { DEMO_JOBS } from '../config/demoData';

export const Careers: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters from URL Search Params
  const searchParam = searchParams.get('search') || '';
  const departmentParam = searchParams.get('department') || 'All';
  const employmentTypeParam = searchParams.get('employmentType') || 'All';
  const locationParam = searchParams.get('location') || 'All';
  const companyParam = searchParams.get('company') || 'All';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);

  // State
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(pageParam);
  const [isLoading, setIsLoading] = useState(true);

  // FAQ Accordion State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Fetch Jobs from API with fallback to client demo data
  const fetchJobs = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await jobsApi.getJobs({
        search: searchParam,
        department: departmentParam,
        employmentType: employmentTypeParam,
        location: locationParam,
        company: companyParam,
        page: currentPage,
        limit: 6,
      });

      if (res.success && res.data) {
        setJobs(res.data.jobs);
        setTotalJobs(res.data.total);
        setTotalPages(res.data.totalPages);
      } else {
        // Fallback filter over local demo jobs for testing offline or mock
        const today = new Date().toISOString().split('T')[0];
        let fallback = (DEMO_JOBS as unknown as JobOpening[]).filter(
          (j) => j.status === 'published' && (!j.applicationDeadline || j.applicationDeadline >= today)
        );

        if (searchParam) {
          const q = searchParam.toLowerCase();
          fallback = fallback.filter(
            (j) =>
              j.title.toLowerCase().includes(q) ||
              j.department.toLowerCase().includes(q) ||
              j.summary.toLowerCase().includes(q) ||
              j.requiredSkills?.some((s) => s.toLowerCase().includes(q))
          );
        }
        if (departmentParam !== 'All') {
          fallback = fallback.filter((j) => j.department.toLowerCase() === departmentParam.toLowerCase());
        }
        if (employmentTypeParam !== 'All') {
          fallback = fallback.filter((j) => j.employmentType.toLowerCase() === employmentTypeParam.toLowerCase());
        }
        if (locationParam !== 'All') {
          fallback = fallback.filter((j) => j.location.toLowerCase().includes(locationParam.toLowerCase()));
        }
        if (companyParam !== 'All') {
          fallback = fallback.filter(
            (j) =>
              j.company.toLowerCase() === companyParam.toLowerCase() ||
              (j.division && j.division.toLowerCase() === companyParam.toLowerCase())
          );
        }

        setJobs(fallback);
        setTotalJobs(fallback.length);
        setTotalPages(Math.ceil(fallback.length / 6) || 1);
      }
    } catch (err) {
      console.error('Failed to fetch job openings:', err);
    } finally {
      setIsLoading(false);
    }
  }, [searchParam, departmentParam, employmentTypeParam, locationParam, companyParam, currentPage]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Derived unique departments and locations for filter dropdowns
  const availableDepartments = useMemo(() => {
    return ['Property Operations', 'Engineering', 'Market Research', 'Administration', 'Marketing'];
  }, []);

  const availableLocations = useMemo(() => {
    return ['Viluppuram', 'Panruti', 'Cuddalore', 'Remote', 'Hybrid'];
  }, []);

  // Filter Update Handlers
  const updateQueryParam = (key: string, value: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (!value || value === 'All') {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      next.set('page', '1');
      return next;
    });
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
    setCurrentPage(1);
  };

  return (
    <div className="space-y-0">
      <SEO
        title="Careers at ZIMO Groups | Professional Openings & Internships"
        description="Explore high-impact career opportunities and student internship tracks across ZIMO Estate and ZIMO Networks in Tamil Nadu."
        canonicalPath="/careers"
      />
      {/* 1. Page Hero with Single H1 */}
      <PageHero
        badge={careersPageContent.hero.badge}
        title={careersPageContent.hero.title}
        subtitle={careersPageContent.hero.subtitle}
        breadcrumb={careersPageContent.hero.breadcrumb}
        actions={
          <div className="flex flex-wrap gap-4">
            <a href="#open-positions">
              <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                View Open Positions
              </Button>
            </a>
            <button
              type="button"
              onClick={() => {
                updateQueryParam('employmentType', 'Internship');
                const el = document.getElementById('open-positions');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-300 rounded-lg text-sm font-semibold bg-white text-gray-800 hover:bg-gray-50 shadow-2xs"
            >
              <GraduationCap className="w-4 h-4 text-brand-violet" />
              <span>Explore Internships</span>
            </button>
          </div>
        }
      />

      {/* Anti-Fabrication Notice Banner */}
      <div className="bg-amber-50 border-y border-amber-200 px-4 py-3 text-xs text-amber-900">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
          <span>{careersPageContent.hero.antiFabricationNotice}</span>
        </div>
      </div>

      {/* 2. Work Culture Section */}
      <Section id="work-culture" spacing="lg">
        <div className="space-y-8">
          <div className="max-w-3xl space-y-4">
            <SectionHeading
              badge="Professional Ethos"
              title={careersPageContent.workCulture.heading}
              subtitle={careersPageContent.workCulture.subtitle}
            />
            <p className="text-base text-gray-700 leading-relaxed">
              {careersPageContent.workCulture.body}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {careersPageContent.workCulture.pillars.map((pillar, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3 shadow-2xs hover:border-brand-violet transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-brand-violet flex items-center justify-center font-bold">
                  {idx + 1}
                </div>
                <h3 className="text-base font-bold text-gray-900">{pillar.title}</h3>
                <p className="text-xs text-gray-600 leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 3. Why Join ZIMO Section */}
      <Section id="why-join" bg="surface" spacing="lg">
        <div className="space-y-8">
          <SectionHeading
            badge="Career Growth"
            title={careersPageContent.whyJoinZimo.heading}
            subtitle={careersPageContent.whyJoinZimo.subtitle}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {careersPageContent.whyJoinZimo.reasons.map((reason, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-7 shadow-2xs space-y-2 hover:border-brand-violet transition-colors"
              >
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <span className="text-brand-violet font-bold">&bull;</span>
                  <span>{reason.title}</span>
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed pl-3.5">
                  {reason.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 4. Open Positions & Filters Section */}
      <Section id="open-positions" bg="white" spacing="lg">
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <SectionHeading
                badge="Current Opportunities"
                title="Verified Open Positions"
                subtitle="Explore verified full-time positions, contracts, and student internships across our operating subsidiaries."
              />
            </div>
            <p className="text-xs text-gray-500 font-medium">
              Showing <strong>{totalJobs}</strong> published opening{totalJobs === 1 ? '' : 's'}
            </p>
          </div>

          {/* Search and Dropdown Filter Bar */}
          <JobFilters
            search={searchParam}
            onSearchChange={(val) => updateQueryParam('search', val)}
            department={departmentParam}
            onDepartmentChange={(val) => updateQueryParam('department', val)}
            employmentType={employmentTypeParam}
            onEmploymentTypeChange={(val) => updateQueryParam('employmentType', val)}
            location={locationParam}
            onLocationChange={(val) => updateQueryParam('location', val)}
            company={companyParam}
            onCompanyChange={(val) => updateQueryParam('company', val)}
            onClearFilters={clearAllFilters}
            departments={availableDepartments}
            locations={availableLocations}
          />

          {/* Job Listings Grid */}
          {isLoading ? (
            <div className="py-20">
              <LoadingState message="Retrieving verified job opportunities..." />
            </div>
          ) : jobs.length === 0 ? (
            <div className="py-12">
              <EmptyState
                title="No openings currently match your criteria"
                description="We do not currently have published openings matching this specific filter combination. New opportunities are posted here directly by our hiring desk."
                actionLabel="Clear All Filters"
                onAction={clearAllFilters}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pt-6 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
              <span>
                Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
              </span>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => {
                    const prevPage = Math.max(1, currentPage - 1);
                    setCurrentPage(prevPage);
                    updateQueryParam('page', String(prevPage));
                  }}
                >
                  Previous
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => {
                    const nextPage = currentPage + 1;
                    setCurrentPage(nextPage);
                    updateQueryParam('page', String(nextPage));
                  }}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* 5. Student Internships Preview Section */}
      <Section id="internships-preview" bg="surface" spacing="lg">
        <div className="bg-white rounded-3xl border border-gray-200 p-8 sm:p-12 shadow-2xs space-y-6">
          <div className="max-w-2xl space-y-3">
            <span className="text-xs font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-bold">
              {careersPageContent.internshipsPreview.badge}
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-gray-900">
              {careersPageContent.internshipsPreview.heading}
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              {careersPageContent.internshipsPreview.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {careersPageContent.internshipsPreview.benefits.map((b, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
                <span className="text-blue-600 font-bold">&#10003;</span>
                <span>{b}</span>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                updateQueryParam('employmentType', 'Internship');
                const el = document.getElementById('open-positions');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-violet text-white font-semibold text-sm rounded-lg hover:bg-brand-violet-hover shadow-subtle transition-colors"
            >
              <span>{careersPageContent.internshipsPreview.filterActionLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </Section>

      {/* 6. Recruitment Process Section */}
      <Section id="recruitment-process" spacing="lg">
        <div className="space-y-10">
          <SectionHeading
            badge="Selection Milestones"
            title={careersPageContent.recruitmentProcess.heading}
            subtitle={careersPageContent.recruitmentProcess.subtitle}
          />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {careersPageContent.recruitmentProcess.steps.map((st) => (
              <div
                key={st.number}
                className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3 shadow-2xs flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <span className="text-2xl font-heading font-extrabold text-brand-violet opacity-60">
                    {st.number}
                  </span>
                  <h3 className="text-sm font-bold text-gray-900 leading-snug">{st.title}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{st.desc}</p>
                </div>
                <div className="pt-3 border-t border-gray-100 text-[11px] font-semibold text-brand-violet">
                  Stage {st.number}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 7. FAQ Section (Accordion) */}
      <Section id="careers-faq" bg="surface" spacing="lg">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <SectionHeading
              badge="Candidate Support"
              title={careersPageContent.faq.heading}
              subtitle={careersPageContent.faq.subtitle}
              align="center"
            />
          </div>

          <div className="space-y-3">
            {careersPageContent.faq.items.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-gray-900 hover:bg-gray-50 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-brand-violet' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-4 text-xs text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Section>

      {/* 8. Application CTA Section */}
      <Section id="careers-cta" spacing="md">
        <div className="bg-primary text-white rounded-3xl p-8 sm:p-12 shadow-sm relative overflow-hidden">
          <div className="max-w-2xl space-y-4 relative z-10">
            <span className="text-xs font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-primary-700 text-primary-200 border border-primary-600 inline-block">
              General Inquiries
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight">
              {careersPageContent.applicationCta.heading}
            </h2>
            <p className="text-sm sm:text-base text-primary-100 leading-relaxed">
              {careersPageContent.applicationCta.description}
            </p>

            <div className="pt-4 flex flex-wrap gap-4">
              <a href="#open-positions">
                <Button
                  variant="primary"
                  size="md"
                  className="bg-white text-brand-violet hover:bg-gray-100 border-none font-bold"
                >
                  {careersPageContent.applicationCta.browseRolesLabel} &rarr;
                </Button>
              </a>
              <Link to="/contact">
                <Button variant="ghost" size="md" className="text-white hover:bg-primary-700 border border-primary-600">
                  {careersPageContent.applicationCta.generalInquiryLabel}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
};

export default Careers;
