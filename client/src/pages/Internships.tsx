import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Award,
  Users2,
  AlertCircle,
  ArrowRight,
  ExternalLink,
  Sparkles,
  FileText,
} from 'lucide-react';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { SectionHeading } from '../components/common/SectionHeading';
import { Button } from '../components/common/Button';
import { LoadingState } from '../components/common/LoadingState';
import { EmptyState } from '../components/common/EmptyState';
import { InternshipCard } from '../components/internships/InternshipCard';
import { InternshipFilters } from '../components/internships/InternshipFilters';
import { SEO } from '../components/common/SEO';
import { internshipsApi } from '../api/internships';
import type { InternshipListing } from '../../../shared/types';
import {
  StudentApplicationModal,
  type ProgramType,
} from '../components/internships/StudentApplicationModal';
import { internshipsAndCoursesContent } from '../config/content';
import { networksDivisionContent } from '../config/content';
import {
  buildBreadcrumbSchema,
  buildNetworksBusinessSchema,
  buildWebPageSchema,
  resolveSiteOrigin,
} from '../utils/seoSchemas';

export const Internships: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters from URL Search Params
  const searchParam = searchParams.get('search') || '';
  const divisionParam = searchParams.get('division') || 'All';
  const workModeParam = searchParams.get('workMode') || 'All';
  const locationParam = searchParams.get('location') || 'All';
  const categoryParam = searchParams.get('category') || 'All';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);

  // State
  const [internships, setInternships] = useState<InternshipListing[]>([]);
  const [totalInternships, setTotalInternships] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(pageParam);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State for Student Registration & Resume Submission
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTrackForModal, setSelectedTrackForModal] = useState<string>('Fullstack Development');
  const [selectedProgramTypeForModal, setSelectedProgramTypeForModal] = useState<ProgramType>('paid_internship');
  const [internshipIdForModal, setInternshipIdForModal] = useState<string | undefined>(undefined);

  // Fetch Internships
  const fetchInternships = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await internshipsApi.getInternships({
        search: searchParam,
        division: divisionParam,
        workMode: workModeParam,
        location: locationParam,
        categoryType: categoryParam !== 'All' ? categoryParam : undefined,
        page: currentPage,
        limit: 12,
      });

      if (res.success && res.data) {
        setInternships(res.data.internships);
        setTotalInternships(res.data.total);
        setTotalPages(res.data.totalPages);
      } else {
        setInternships([]);
        setTotalInternships(0);
        setTotalPages(1);
      }
    } catch (err) {
      console.error('Failed to fetch internship openings:', err);
    } finally {
      setIsLoading(false);
    }
  }, [searchParam, divisionParam, workModeParam, locationParam, categoryParam, currentPage]);

  useEffect(() => {
    fetchInternships();
  }, [fetchInternships]);

  const availableLocations = useMemo(() => {
    return ['All Locations', 'Online / Remote', 'Tamil Nadu / Remote', 'Panruti', 'Viluppuram', 'Cuddalore'];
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
    setSearchParams(new URLSearchParams(), { replace: true });
    setCurrentPage(1);
  };

  const handleApplyClick = (
    internship: InternshipListing,
    programType: ProgramType
  ) => {
    setSelectedTrackForModal(internship.title);
    setSelectedProgramTypeForModal(programType);
    setInternshipIdForModal(internship.id);
    setIsModalOpen(true);
  };

  const origin = resolveSiteOrigin();
  const internshipsTitle = 'Student Internships (Paid ₹1,299 / Free) & IT Courses (₹899) | ZIMO Networks';
  const internshipsDescription =
    'Explore ZIMO Networks paid (₹1,299) and free unpaid student internships across Fullstack, Prompt Engineering, App Dev, and Digital Marketing, plus ₹899 certification courses.';
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'Careers', href: '/careers' },
    { label: 'Internships & Courses', href: '/careers/internships' },
  ];

  return (
    <div className="space-y-0 w-full max-w-full overflow-x-hidden">
      <SEO
        title={internshipsTitle}
        description={internshipsDescription}
        canonicalPath="/careers/internships"
        schema={[
          buildWebPageSchema({
            origin,
            path: '/careers/internships',
            name: internshipsTitle,
            description: internshipsDescription,
            type: 'CollectionPage',
          }),
          buildNetworksBusinessSchema(networksDivisionContent.services, origin),
          buildBreadcrumbSchema(breadcrumbItems, origin, '/careers/internships'),
        ]}
      />
      {/* 1. Page Hero with Single H1 */}
      <PageHero
        badge={internshipsAndCoursesContent.hero.badge}
        title={internshipsAndCoursesContent.hero.title}
        subtitle={internshipsAndCoursesContent.hero.subtitle}
        breadcrumb={breadcrumbItems}
        actions={
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => {
                setSelectedProgramTypeForModal('paid_internship');
                setSelectedTrackForModal('Fullstack Development');
                setIsModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-brand-violet text-white font-bold text-sm hover:bg-brand-violet-dark shadow-md transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>Apply &amp; Submit Resume</span>
            </button>
            <a href="#available-internships">
              <Button variant="secondary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                View All Tracks
              </Button>
            </a>
          </div>
        }
      />

      <div className="bg-purple-900 text-white border-b border-purple-800 px-4 py-3 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-2 text-center">
          <AlertCircle className="w-4 h-4 text-purple-300 shrink-0" aria-hidden="true" />
          <span>
            <strong>Official ZIMO Policy:</strong> {internshipsAndCoursesContent.hero.antiFabricationNotice}
          </span>
        </div>
      </div>

      {/* 2. Google Form Slot & Program Highlights */}
      <Section id="google-form-portal" spacing="md">
        <div className="space-y-8">
          {/* Google Form Application Slot */}
          <div className="bg-gradient-to-r from-brand-charcoal-dark via-purple-950 to-brand-violet text-white rounded-3xl p-6 sm:p-8 shadow-elevated border border-purple-800">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-white/10 text-purple-200 border border-white/15">
                    {internshipsAndCoursesContent.googleForm.badge}
                  </span>
                  <span className="text-xs text-purple-300 font-semibold">
                    Google Form Portal
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {internshipsAndCoursesContent.googleForm.title}
                </h2>
                <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
                  {internshipsAndCoursesContent.googleForm.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={internshipsAndCoursesContent.googleForm.url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-brand-violet font-bold text-sm hover:bg-gray-100 shadow-md transition-all"
                >
                  <span>{internshipsAndCoursesContent.googleForm.buttonLabel}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProgramTypeForModal('paid_internship');
                    setSelectedTrackForModal('Fullstack Development');
                    setIsModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-brand-violet text-white font-bold text-sm hover:bg-brand-violet-dark border border-purple-500 shadow-md transition-all"
                >
                  <FileText className="w-4 h-4" />
                  <span>Register on Site</span>
                </button>
              </div>
            </div>
          </div>

          {/* 3 Value Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-2.5 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-brand-violet flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Paid Internship (₹1,299)</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Dedicated senior mentorship, live client microservice contribution, code reviews, and recognized performance certification.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-2.5 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Unpaid Internship (Free)</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Merit-based practical milestone tracks across Fullstack, Prompt Engineering, App Dev, and Digital Marketing without training fee.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-2.5 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Certification Courses (₹899)</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Structured courses for everyone at flat ₹899: Python, Web Dev, Prompt Engineering, Machine Learning, Data Science, Networking &amp; DevOps.
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* Educational & Practical Pillars */}
      <Section id="internship-benefits" spacing="md">
        <div className="space-y-8">
          <SectionHeading
            badge="Program Pillars"
            title="What Students Gain Through ZIMO Internships"
            subtitle="Our programs bridge academic theory with real operations across Viluppuram, Panruti, and Cuddalore."
          />
          <div className="grid grid-cols-1 sm-wide:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-brand-violet flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Hands-On Contribution</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Work directly with active land surveyors and software engineers on real operational deliverables.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <Users2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Dedicated Mentorship</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Receive weekly one-on-one code reviews, valuation audits, and technical guidance from senior team members.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Structured Learning Stipend</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Transparent stipend structures aligned with practical milestone deliverables and institutional requirements.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Pre-Placement (PPO)</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Outstanding interns receive priority consideration for future full-time roles upon graduation.
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* 3. Available Internship Openings & Filters */}
      <Section id="available-internships" bg="surface" spacing="lg">
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <SectionHeading
                badge="Active Cohorts &amp; Courses"
                title="Available Internships &amp; Certification Courses"
                subtitle="Select an internship role with Paid (₹1,299) or Unpaid options, or enroll in ₹899 skill certification courses."
              />
            </div>
            <p className="text-xs text-gray-500 font-medium">
              Showing <strong>{totalInternships}</strong> published program{totalInternships === 1 ? '' : 's'}
            </p>
          </div>

          {/* Category Tabs: All / Internships / Courses */}
          <div className="flex flex-wrap gap-2 pt-2 border-b border-gray-200 pb-3">
            <button
              type="button"
              onClick={() => updateQueryParam('category', 'All')}
              className={`px-4 py-2 min-h-[44px] lg:min-h-0 rounded-xl text-xs font-bold transition-all ${
                categoryParam === 'All'
                  ? 'bg-brand-violet text-white shadow-2xs'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              All Programs ({totalInternships})
            </button>
            <button
              type="button"
              onClick={() => updateQueryParam('category', 'internship')}
              className={`px-4 py-2 min-h-[44px] lg:min-h-0 rounded-xl text-xs font-bold transition-all ${
                categoryParam === 'internship'
                  ? 'bg-brand-violet text-white shadow-2xs'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              Internship Roles (Paid ₹1,299 / Unpaid)
            </button>
            <button
              type="button"
              onClick={() => updateQueryParam('category', 'course')}
              className={`px-4 py-2 min-h-[44px] lg:min-h-0 rounded-xl text-xs font-bold transition-all ${
                categoryParam === 'course'
                  ? 'bg-brand-violet text-white shadow-2xs'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              Certification Courses (₹899)
            </button>
          </div>

          {/* Filter Bar */}
          <InternshipFilters
            search={searchParam}
            onSearchChange={(val) => updateQueryParam('search', val)}
            division={divisionParam}
            onDivisionChange={(val) => updateQueryParam('division', val)}
            workMode={workModeParam}
            onWorkModeChange={(val) => updateQueryParam('workMode', val)}
            location={locationParam}
            onLocationChange={(val) => updateQueryParam('location', val)}
            onClearFilters={clearAllFilters}
            locations={availableLocations}
          />

          {/* Internship Card Grid */}
          {isLoading ? (
            <div className="py-20">
              <LoadingState message="Retrieving active student internship & course opportunities..." />
            </div>
          ) : internships.length === 0 ? (
            <div className="py-12">
              <EmptyState
                title="No internships currently match your criteria"
                description="We do not currently have published student openings matching this filter criteria. Check back regularly as new cohort opportunities are announced."
                actionLabel="Clear All Filters"
                onAction={clearAllFilters}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {internships.map((internship) => (
                <InternshipCard
                  key={internship.id}
                  internship={internship}
                  onApplyClick={handleApplyClick}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pt-6 border-t border-gray-200 flex items-center justify-between text-xs text-gray-600">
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

      {/* 4. Direct Registration CTA */}
      <Section spacing="md">
        <div className="bg-primary text-white rounded-3xl p-5 sm:p-10 lg:p-12 shadow-sm relative overflow-hidden">
          <div className="max-w-2xl space-y-4 relative z-10">
            <span className="text-xs font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-primary-700 text-primary-200 border border-primary-600 inline-block">
              Talent Enrollment Gateway
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight">
              Ready to Advance Your Practical Technical Capabilities?
            </h2>
            <p className="text-sm sm:text-base text-primary-100 leading-relaxed">
              Submit your academic details, learning queries, and resume today. Our talent evaluation team reviews student profiles daily.
            </p>

            <div className="pt-4 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => {
                  setSelectedProgramTypeForModal('paid_internship');
                  setSelectedTrackForModal('Fullstack Development');
                  setIsModalOpen(true);
                }}
                className="px-6 py-3 min-h-[44px] rounded-xl bg-white text-brand-violet hover:bg-gray-100 font-bold text-sm shadow-md transition-all"
              >
                Register &amp; Upload Resume &rarr;
              </button>
              <Link to="/contact">
                <Button variant="ghost" size="md" className="text-white hover:bg-primary-700 border border-primary-600">
                  Contact HR Desk
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Section>

      {/* Student Application Modal */}
      <StudentApplicationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialTrack={selectedTrackForModal}
        initialProgramType={selectedProgramTypeForModal}
        internshipId={internshipIdForModal}
      />
    </div>
  );
};

export default Internships;


