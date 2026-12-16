import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MapPin,
  Search,
  Filter,
  RotateCcw,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import type { LandPlot, LandLayoutName } from '../../../shared/types';
import { LAND_LAYOUT_NAMES } from '../../../shared/types';
import { landApi, type LandPlotQueryParams } from '../api/land';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { Button } from '../components/common/Button';
import { LoadingState } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { LandPlotCard } from '../components/estate/LandPlotCard';
import { LandEnquiryModal } from '../components/estate/LandEnquiryModal';
import { SEO } from '../components/common/SEO';
import {
  buildBreadcrumbSchema,
  buildEstateBusinessSchema,
  buildWebPageSchema,
  resolveSiteOrigin,
} from '../utils/seoSchemas';

const LAYOUT_DESCRIPTIONS: Record<string, { subtitle: string; location: string; tamil: string }> = {
  'Senthoor Garden': {
    subtitle: 'Residential Layout Plots (1–41) with approved road access and survey title records.',
    location: 'Mayilam, Tindivanam Taluk, Villupuram District, Tamil Nadu (Survey 63/2A2, 63/2B2A)',
    tamil: 'செந்தூர் கார்டன்',
  },
  'Sri Vijayashakthi Nagar': {
    subtitle: 'Extensive residential layout development (Plots 1–98) with verified boundaries.',
    location: 'Avarakuppam, Tindivanam, Villupuram District, Tamil Nadu',
    tamil: 'ஸ்ரீ விஜயசக்தி நகர்',
  },
  'Om Sakthi Nagar': {
    subtitle: 'Residential layout corridor along Tindivanam to Kootteripattu road.',
    location: 'Tindivanam to Kootteripattu Road Corridor, Villupuram District, Tamil Nadu',
    tamil: 'ஓம்சக்தி நகர்',
  },
};

export const LandPlots: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL state synchronization
  const layoutParam = searchParams.get('layout') || 'All';
  const searchParam = searchParams.get('search') || '';
  const sortParam = searchParams.get('sortBy') || 'plotNumber';
  const sortOrderParam = (searchParams.get('sortOrder') as 'asc' | 'desc') || 'asc';
  const minAreaParam = searchParams.get('minArea') ? Number(searchParams.get('minArea')) : undefined;
  const maxAreaParam = searchParams.get('maxArea') ? Number(searchParams.get('maxArea')) : undefined;
  const minPriceParam = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined;
  const maxPriceParam = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;

  // Local state
  const [activeLayout, setActiveLayout] = useState<string>(layoutParam);
  const [searchTerm, setSearchTerm] = useState<string>(searchParam);
  const [sortBy, setSortBy] = useState<string>(sortParam);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(sortOrderParam);
  const [minArea, setMinArea] = useState<string>(minAreaParam ? String(minAreaParam) : '');
  const [maxArea, setMaxArea] = useState<string>(maxAreaParam ? String(maxAreaParam) : '');
  const [minPrice, setMinPrice] = useState<string>(minPriceParam ? String(minPriceParam) : '');
  const [maxPrice, setMaxPrice] = useState<string>(maxPriceParam ? String(maxPriceParam) : '');

  const [plots, setPlots] = useState<LandPlot[]>([]);
  const [totalPlots, setTotalPlots] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Enquiry modal state
  const [selectedPlotForEnquiry, setSelectedPlotForEnquiry] = useState<LandPlot | null>(null);
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);

  // Mobile filters drawer toggle
  const [showFilters, setShowFilters] = useState(false);

  // Sync state with search params
  const updateUrlParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const nextParams = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([key, val]) => {
        if (val === undefined || val === '' || val === 'All') {
          nextParams.delete(key);
        } else {
          nextParams.set(key, val);
        }
      });
      setSearchParams(nextParams, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  // Load available land plots from backend
  const loadPlots = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params: LandPlotQueryParams = {
        layoutName: activeLayout !== 'All' ? (activeLayout as LandLayoutName) : undefined,
        search: searchTerm.trim() || undefined,
        minArea: minArea ? Number(minArea) : undefined,
        maxArea: maxArea ? Number(maxArea) : undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        sortBy: sortBy as any,
        sortOrder: sortOrder,
        limit: 100,
      };

      const res = await landApi.getPublicPlots(params);
      if (res.success && res.data) {
        setPlots(res.data.plots);
        setTotalPlots(res.data.total);
      } else {
        setError(res.error || 'Failed to retrieve available land plots.');
      }
    } catch (err: any) {
      setError(err?.message || 'Network error while retrieving land plots.');
    } finally {
      setIsLoading(false);
    }
  }, [activeLayout, searchTerm, sortBy, sortOrder, minArea, maxArea, minPrice, maxPrice]);

  useEffect(() => {
    loadPlots();
  }, [loadPlots]);

  const handleLayoutTabChange = (layout: string) => {
    setActiveLayout(layout);
    updateUrlParams({ layout: layout === 'All' ? undefined : layout });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrlParams({ search: searchTerm.trim() || undefined });
  };

  const handleSortChange = (newSort: string) => {
    let order: 'asc' | 'desc' = 'asc';
    let field = newSort;

    if (newSort === 'newest') {
      field = 'createdAt';
      order = 'desc';
    } else if (newSort === 'area-asc') {
      field = 'totalAreaSqFt';
      order = 'asc';
    } else if (newSort === 'area-desc') {
      field = 'totalAreaSqFt';
      order = 'desc';
    } else if (newSort === 'price-asc') {
      field = 'price';
      order = 'asc';
    } else if (newSort === 'price-desc') {
      field = 'price';
      order = 'desc';
    } else if (newSort === 'plot-asc') {
      field = 'plotNumber';
      order = 'asc';
    }

    setSortBy(field);
    setSortOrder(order);
    updateUrlParams({ sortBy: field, sortOrder: order });
  };

  const handleResetFilters = () => {
    setActiveLayout('All');
    setSearchTerm('');
    setSortBy('plotNumber');
    setSortOrder('asc');
    setMinArea('');
    setMaxArea('');
    setMinPrice('');
    setMaxPrice('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const handleOpenEnquiry = (plot: LandPlot) => {
    setSelectedPlotForEnquiry(plot);
    setIsEnquiryModalOpen(true);
  };

  const origin = resolveSiteOrigin();
  const landPlotsTitle = 'Available Residential Land Plots in Tindivanam & Viluppuram | ZIMO Estate';
  const landPlotsDescription =
    'Explore verified residential land opportunities with ZIMO Estate. Browse available plots across Senthoor Garden, Sri Vijayashakthi Nagar, and Om Sakthi Nagar in Viluppuram district, Tamil Nadu.';
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'Our Companies', href: '/companies' },
    { label: 'ZIMO Estate', href: '/companies/estate' },
    { label: 'Available Land Plots', href: '/estate/land-plots' },
  ];

  return (
    <div className="space-y-0">
      <SEO
        title={landPlotsTitle}
        description={landPlotsDescription}
        canonicalPath="/estate/land-plots"
        schema={[
          buildWebPageSchema({
            origin,
            path: '/estate/land-plots',
            name: landPlotsTitle,
            description: landPlotsDescription,
            type: 'CollectionPage',
          }),
          buildEstateBusinessSchema(origin),
          buildBreadcrumbSchema(breadcrumbItems, origin, '/estate/land-plots'),
        ]}
      />

      {/* Hero Header */}
      <PageHero
        badge="ZIMO Estate • Land Division"
        title="Available Land Plots"
        subtitle="Explore verified residential land opportunities with ZIMO Estate across Viluppuram district, Tamil Nadu."
        breadcrumb={breadcrumbItems}
      />

      {/* Layout Tabs Section */}
      <div className="bg-white border-b border-slate-200 sticky top-20 zimo-landscape-sticky-offset z-20 shadow-xs">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm-wide:px-6 lg:px-8 desktop:px-10">
          <div className="flex items-center justify-between gap-2 sm-wide:gap-4 py-2.5">
            <div className="flex items-center gap-2 overflow-x-auto flex-1 min-w-0 py-0.5">
              <button
                type="button"
                onClick={() => handleLayoutTabChange('All')}
                className={`px-3.5 sm-wide:px-4 py-2 min-h-[44px] lg:min-h-[38px] text-xs sm-wide:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeLayout === 'All'
                    ? 'bg-brand-violet text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                All Layouts ({totalPlots})
              </button>
              {LAND_LAYOUT_NAMES.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => handleLayoutTabChange(name)}
                  className={`px-3.5 sm-wide:px-4 py-2 min-h-[44px] lg:min-h-[38px] text-xs sm-wide:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    activeLayout === name
                      ? 'bg-brand-violet text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <span>{name}</span>
                  <span className="text-[11px] opacity-80 hidden md:inline">
                    ({LAYOUT_DESCRIPTIONS[name]?.tamil})
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-semibold rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 shrink-0"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <Section id="available-land-catalog" bg="surface" spacing="md">
        <div className="space-y-6">
          {/* Active Layout Description Callout */}
          {activeLayout !== 'All' && LAYOUT_DESCRIPTIONS[activeLayout] && (
            <div className="bg-white rounded-xl border border-brand-violet-border/30 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-brand-charcoal-dark">
                    {activeLayout} ({LAYOUT_DESCRIPTIONS[activeLayout].tamil})
                  </h2>
                  <span className="text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                    Verified Unsold Listings
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {LAYOUT_DESCRIPTIONS[activeLayout].subtitle}
                </p>
                <p className="text-xs font-medium text-brand-violet mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {LAYOUT_DESCRIPTIONS[activeLayout].location}
                </p>
              </div>

              <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-200 shrink-0">
                <span className="font-bold text-slate-700 block">Sold Plot Protection:</span>
                Plots marked with pen circles on the physical layout have been excluded from public view.
              </div>
            </div>
          )}

          {/* Search, Filter Bar and Sorting Controls */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm-wide:p-5 shadow-subtle space-y-4">
            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm-wide:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Keyword / Plot # Search */}
              <div className="relative sm-wide:col-span-2">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by plot number (e.g. 5, Plot 12) or location..."
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent"
                />
              </div>

              {/* Sort by dropdown */}
              <div>
                <select
                  value={
                    sortBy === 'createdAt'
                      ? 'newest'
                      : sortBy === 'totalAreaSqFt' && sortOrder === 'asc'
                      ? 'area-asc'
                      : sortBy === 'totalAreaSqFt' && sortOrder === 'desc'
                      ? 'area-desc'
                      : sortBy === 'price' && sortOrder === 'asc'
                      ? 'price-asc'
                      : sortBy === 'price' && sortOrder === 'desc'
                      ? 'price-desc'
                      : 'plot-asc'
                  }
                  onChange={(e) => handleSortChange(e.target.value)}
                  aria-label="Sort land plots"
                  className="w-full py-2.5 px-3 text-xs sm:text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent font-medium text-slate-700"
                >
                  <option value="plot-asc">Sort by Plot Number (Ascending)</option>
                  <option value="newest">Sort by Newest Listings</option>
                  <option value="area-asc">Sort by Area (Smallest first)</option>
                  <option value="area-desc">Sort by Area (Largest first)</option>
                  <option value="price-asc">Sort by Price (Lowest first)</option>
                  <option value="price-desc">Sort by Price (Highest first)</option>
                </select>
              </div>

              {/* Submit / Reset Actions */}
              <div className="flex items-center gap-2">
                <Button type="submit" variant="primary" size="md" className="flex-1 text-xs">
                  Apply Search
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleResetFilters}
                  className="text-xs px-3"
                  title="Reset all filters"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </Button>
              </div>
            </form>

            {/* Expandable Area & Price Range Filters (visible on desktop or toggled on mobile) */}
            <div className={`pt-3 border-t border-slate-100 ${showFilters ? 'block' : 'hidden lg:block'}`}>
              <div className="grid grid-cols-1 sm-wide:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {/* Min Area */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Min Area (sq.ft)
                  </label>
                  <input
                    type="number"
                    value={minArea}
                    onChange={(e) => setMinArea(e.target.value)}
                    placeholder="e.g. 1000"
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-violet"
                  />
                </div>

                {/* Max Area */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Max Area (sq.ft)
                  </label>
                  <input
                    type="number"
                    value={maxArea}
                    onChange={(e) => setMaxArea(e.target.value)}
                    placeholder="e.g. 2400"
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-violet"
                  />
                </div>

                {/* Min Price */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Min Price (₹)
                  </label>
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="e.g. 500000"
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-violet"
                  />
                </div>

                {/* Max Price */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Max Price (₹)
                  </label>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="e.g. 2500000"
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-violet"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Results Summary Bar */}
          <div className="flex flex-col sm-wide:flex-row sm-wide:items-center justify-between gap-2.5 text-xs sm-wide:text-sm text-slate-600 px-1">
            <div>
              <h2 className="text-base sm-wide:text-lg font-bold text-brand-charcoal-dark">
                {activeLayout !== 'All'
                  ? `${activeLayout} — Verified Available Plots`
                  : 'Verified Available Land Plots'}
              </h2>
              <p>
                Showing <span className="font-bold text-slate-900">{plots.length}</span> verified available{' '}
                {plots.length === 1 ? 'plot' : 'plots'}
                {activeLayout !== 'All' ? ` in ${activeLayout}` : ' across all approved layouts'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 text-xs font-semibold shrink-0 self-start sm-wide:self-center">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Only Unsold Plots Published</span>
            </div>
          </div>

          {/* Loading, Error or Plots Grid */}
          {isLoading ? (
            <div className="py-20">
              <LoadingState message="Fetching verified available land plots..." />
            </div>
          ) : error ? (
            <ErrorState
              title="Unable to Load Land Plots"
              message={error}
              onRetry={loadPlots}
            />
          ) : plots.length === 0 ? (
            <EmptyState
              title="No Available Plots Matching Your Criteria"
              description="All matching plots in this criteria may be sold, pending verification, or do not match your search filters. Try adjusting your filter parameters or selecting another layout."
              actionLabel="Reset Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <div className="grid grid-cols-1 sm-wide:grid-cols-2 lg:grid-cols-3 gap-6">
              {plots.map((plot) => (
                <LandPlotCard
                  key={plot.id}
                  plot={plot}
                  onEnquire={handleOpenEnquiry}
                />
              ))}
            </div>
          )}

          {/* Bottom Trust & Legal Advisory */}
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-3 mt-8">
            <Sparkles className="w-4 h-4 text-brand-violet shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold text-slate-900">
                Official ZIMO Estate Plot Reservation Mandate:
              </span>
              <p className="leading-relaxed">
                Plots marked with pen circles or ovals on the physical survey layout maps indicate that they have already been sold and are strictly excluded from public listing. Only verified unsold plots appear on this portal. If measurements or exact coordinates are not documented, our on-ground team assists with direct site visits and field measurements.
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* Enquiry Modal */}
      <LandEnquiryModal
        plot={selectedPlotForEnquiry}
        isOpen={isEnquiryModalOpen}
        onClose={() => {
          setIsEnquiryModalOpen(false);
          setSelectedPlotForEnquiry(null);
        }}
      />
    </div>
  );
};

export default LandPlots;
