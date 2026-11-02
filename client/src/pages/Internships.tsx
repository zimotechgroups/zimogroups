import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Award,
  Users2,
  AlertCircle,
  ArrowRight,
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

export const Internships: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters from URL Search Params
  const searchParam = searchParams.get('search') || '';
  const divisionParam = searchParams.get('division') || 'All';
  const workModeParam = searchParams.get('workMode') || 'All';
  const locationParam = searchParams.get('location') || 'All';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);

  // State
  const [internships, setInternships] = useState<InternshipListing[]>([]);
  const [totalInternships, setTotalInternships] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(pageParam);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch Internships
  const fetchInternships = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await internshipsApi.getInternships({
        search: searchParam,
        division: divisionParam,
        workMode: workModeParam,
        location: locationParam,
        page: currentPage,
        limit: 6,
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
  }, [searchParam, divisionParam, workModeParam, locationParam, currentPage]);

  useEffect(() => {
    fetchInternships();
  }, [fetchInternships]);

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
    setSearchParams(new URLSearchParams(), { replace: true });
    setCurrentPage(1);
  };

  return (
    <div className="space-y-0">
      <SEO
        title="Internship Programs | ZIMO Groups Future Talent"
        description="Accelerate your career with industry-oriented student internships at ZIMO Estate and ZIMO Networks in Tamil Nadu."
        canonicalPath="/careers/internships"
      />
      {/* 1. Page Hero with Single H1 */}
      <PageHero
        badge="Student & Emerging Talent Programs"
        title="Student & Graduate Internships"
        subtitle="Gain practical industry experience across real estate valuation, structured networking, and modern cloud systems."
        breadcrumb={[
          { label: 'Home', href: '/' },
          { label: 'Careers', href: '/careers' },
          { label: 'Internships', href: '/careers/internships' },
        ]}
        actions={
          <div className="flex flex-wrap gap-4">
            <a href="#available-internships">
              <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Explore Active Tracks
              </Button>
            </a>
            <Link to="/careers">
              <Button variant="ghost" size="md" className="border border-gray-300">
                View Full-Time Roles
              </Button>
            </Link>
          </div>
        }
      />

      {/* Anti-Fabrication & Policy Banner */}
      <div className="bg-amber-50 border-y border-amber-200 px-4 py-3 text-xs text-amber-900">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
          <span>
            <strong>ZIMO Policy:</strong> All internship tracks listed here are genuine learning programs.
            Stipends are disclosed transparently, and we never charge training or application fees. Demo positions are explicitly marked [DEMO].
          </span>
        </div>
      </div>

      {/* 2. Program Benefits Pillars */}
      <Section id="internship-benefits" spacing="lg">
        <div className="space-y-8">
          <div className="max-w-3xl space-y-3">
            <SectionHeading
              badge="Educational Experience"
              title="What to Expect from a ZIMO Internship"
              subtitle="We structure our student programs around real client deliverables, dedicated mentorship, and practical skill enablement."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3 shadow-2xs hover:border-brand-violet transition-colors">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-brand-violet flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Hands-On Contribution</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Work directly with production codebases, land survey datasets, and live telecom setups from week one.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3 shadow-2xs hover:border-brand-violet transition-colors">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-brand-violet flex items-center justify-center">
                <Users2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Dedicated Mentorship</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Direct guidance from senior engineers and property valuation specialists with regular code and field reviews.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3 shadow-2xs hover:border-brand-violet transition-colors">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-brand-violet flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Structured Learning Stipend</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Transparent monthly learning stipends provided for all confirmed corporate internship tracks.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3 shadow-2xs hover:border-brand-violet transition-colors">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-brand-violet flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Pre-Placement (PPO)</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Outstanding interns receive fast-track conversion evaluations for permanent junior associate openings.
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
                badge="Active Cohorts"
                title="Available Internship Openings"
                subtitle="Filter by division, work arrangement, and location to explore verified opportunities."
              />
            </div>
            <p className="text-xs text-gray-500 font-medium">
              Showing <strong>{totalInternships}</strong> published internship{totalInternships === 1 ? '' : 's'}
            </p>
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
              <LoadingState message="Retrieving active student internship opportunities..." />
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
                <InternshipCard key={internship.id} internship={internship} />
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

      {/* 4. Application Assistance CTA */}
      <Section spacing="md">
        <div className="bg-primary text-white rounded-3xl p-8 sm:p-12 shadow-sm relative overflow-hidden">
          <div className="max-w-2xl space-y-4 relative z-10">
            <span className="text-xs font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-primary-700 text-primary-200 border border-primary-600 inline-block">
              Academic Inquiries
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight">
              Questions Regarding Academic Credits or Project Deadlines?
            </h2>
            <p className="text-sm sm:text-base text-primary-100 leading-relaxed">
              If your academic institution requires formal internship approval letters or structured MOU documentation, our human resources team can assist your department heads.
            </p>

            <div className="pt-4 flex flex-wrap gap-4">
              <Link to="/contact">
                <Button
                  variant="primary"
                  size="md"
                  className="bg-white text-brand-violet hover:bg-gray-100 border-none font-bold"
                >
                  Contact HR Desk &rarr;
                </Button>
              </Link>
              <Link to="/careers">
                <Button variant="ghost" size="md" className="text-white hover:bg-primary-700 border border-primary-600">
                  Return to Careers
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
};

export default Internships;

