import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  MapPin,
  CheckCircle2,
  Phone,
  X,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import type { PropertyListing } from '../../../shared/types';
import { ALLOWED_ESTATE_LOCATIONS } from '../../../shared/types';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { Button } from '../components/common/Button';
import { LoadingState } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { PropertyCard } from '../components/estate/PropertyCard';
import { PropertyFilters } from '../components/estate/PropertyFilters';
import { SEO } from '../components/common/SEO';
import {
  fetchProperties,
  validateEstateLocation,
  type PropertyQueryParams,
  type PaginatedPropertiesResponse,
} from '../api/properties';
import {
  buildBreadcrumbSchema,
  buildEstateBusinessSchema,
  buildWebPageSchema,
  resolveSiteOrigin,
} from '../utils/seoSchemas';

export const Properties: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Parse filters from URL query parameters (Single source of truth for shareable URLs)
  const filtersFromUrl: PropertyQueryParams = useMemo(() => {
    return {
      search: searchParams.get('search') || '',
      location: searchParams.get('location') || 'All',
      category: searchParams.get('category') || 'All',
      transactionType: searchParams.get('transactionType') || 'All',
      minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
      maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
      minArea: searchParams.get('minArea') ? Number(searchParams.get('minArea')) : undefined,
      maxArea: searchParams.get('maxArea') ? Number(searchParams.get('maxArea')) : undefined,
      page: searchParams.get('page') ? Number(searchParams.get('page')) : 1,
      limit: 6,
    };
  }, [searchParams]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<PaginatedPropertiesResponse | null>(null);
  const [rejectedLocation, setRejectedLocation] = useState<string | undefined>(undefined);

  // Property Details / Enquiry Modal state
  const [selectedProperty, setSelectedProperty] = useState<PropertyListing | null>(null);
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquiryName, setEnquiryName] = useState('');
  const [enquiryEmail, setEnquiryEmail] = useState('');
  const [enquiryPhone, setEnquiryPhone] = useState('');
  const [enquiryMessage, setEnquiryMessage] = useState('');
  const [enquiryError, setEnquiryError] = useState<string | null>(null);

  // Fetch properties function
  const loadProperties = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    // Validate location from URL query
    const locParam = filtersFromUrl.location;
    if (locParam && locParam !== 'All') {
      const validation = validateEstateLocation(locParam);
      if (!validation.isValid) {
        setRejectedLocation(locParam);
      } else {
        setRejectedLocation(undefined);
      }
    } else {
      setRejectedLocation(undefined);
    }

    try {
      const result = await fetchProperties(filtersFromUrl);

      if (!result.success) {
        setError(result.error || 'Failed to retrieve properties');
        setRejectedLocation(result.rejectedLocation || (locParam !== 'All' ? locParam : undefined));
        setResponse(result.data || null);
      } else if (result.data) {
        setResponse(result.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [filtersFromUrl]);

  // Load properties when URL params change
  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  // Update URL query parameters on filter change using functional updater to avoid stale closures
  const handleFilterChange = useCallback((newFilters: Partial<PropertyQueryParams>) => {
    setSearchParams((prev) => {
      const updated = new URLSearchParams(prev);

      Object.entries(newFilters).forEach(([key, value]) => {
        if (value === undefined || value === '' || value === 'All') {
          updated.delete(key);
        } else {
          updated.set(key, String(value));
        }
      });

      // If changing filters other than page, reset page to 1
      if (!('page' in newFilters)) {
        updated.delete('page');
      }

      return updated;
    }, { replace: true });
  }, [setSearchParams]);

  // Clear all filters
  const handleClearFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  // Pagination handler
  const handlePageChange = (newPage: number) => {
    handleFilterChange({ page: newPage });
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  // Modal open
  const handleOpenDetails = (property: PropertyListing) => {
    setSelectedProperty(property);
    setEnquirySuccess(false);
    setEnquiryError(null);
    setEnquiryName('');
    setEnquiryEmail('');
    setEnquiryPhone('');
    setEnquiryMessage(
      `I would like to enquire about ${property.title} (${property.category} for ${property.transactionType}) in ${property.location}, Tamil Nadu.`
    );
  };

  // Submit Enquiry from Modal
  const handleSubmitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnquiryError(null);

    if (!enquiryName.trim() || !enquiryEmail.trim() || !enquiryPhone.trim()) {
      setEnquiryError('Please provide your name, email, and phone number.');
      return;
    }

    if (!/^\+?[0-9]{10,14}$/.test(enquiryPhone.replace(/[\s-]/g, ''))) {
      setEnquiryError('Please enter a valid 10-14 digit telephone number.');
      return;
    }

    setEnquirySubmitting(true);
    try {
      const res = await fetch('/api/estate/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: selectedProperty?.id,
          propertyTitle: selectedProperty?.title,
          fullName: enquiryName,
          email: enquiryEmail,
          phone: enquiryPhone,
          targetLocation: selectedProperty?.location,
          interestedCategory: selectedProperty?.category,
          interestedTransactionType: selectedProperty?.transactionType,
          message: enquiryMessage,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setEnquirySuccess(true);
      } else {
        const issueMessage = Array.isArray(data?.issues) && data.issues[0]?.message ? data.issues[0].message : null;
        setEnquiryError(issueMessage || data?.error || 'Unable to register your enquiry. Please check your details and try again.');
      }
    } catch {
      setEnquiryError('Network error while connecting to ZIMO Estate desk. Please try again shortly.');
    } finally {
      setEnquirySubmitting(false);
    }
  };

  const propertiesList = response?.properties || [];
  const total = response?.total || 0;
  const page = response?.page || 1;
  const totalPages = response?.totalPages || 1;

  const origin = resolveSiteOrigin();
  const propertiesTitle =
    'Verified Properties for Sale, Rent & Lease in Viluppuram, Panruti & Cuddalore | ZIMO Estate';
  const propertiesDescription =
    'Search legally surveyed residential plots, commercial land, agricultural farms, and industrial parcels in Viluppuram, Panruti, and Cuddalore, Tamil Nadu with ZIMO Estate.';
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'Our Companies', href: '/companies' },
    { label: 'ZIMO Estate', href: '/companies/estate' },
    { label: 'Property Listings', href: '/estate/properties' },
  ];

  return (
    <div className="space-y-0">
      <SEO
        title={propertiesTitle}
        description={propertiesDescription}
        canonicalPath="/estate/properties"
        schema={[
          buildWebPageSchema({
            origin,
            path: '/estate/properties',
            name: propertiesTitle,
            description: propertiesDescription,
            type: 'CollectionPage',
          }),
          buildEstateBusinessSchema(origin),
          buildBreadcrumbSchema(breadcrumbItems, origin, '/estate/properties'),
        ]}
      />
      {/* 1. Page Hero with single H1 */}
      <PageHero
        badge="ZIMO Estate Catalog"
        title="Verified Property Listings"
        subtitle="Explore legally surveyed residential, commercial, agricultural, and industrial land parcels in Viluppuram, Panruti, and Cuddalore, Tamil Nadu."
        breadcrumb={breadcrumbItems}
      />

      {/* 2. Strict Boundary Notice Bar */}
      <div className="bg-brand-violet-surface border-y border-brand-violet-border py-3 px-4 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2 text-brand-violet font-semibold">
            <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Authorized Jurisdictions:</span>
            <div className="flex flex-wrap gap-1">
              {ALLOWED_ESTATE_LOCATIONS.map((loc) => (
                <span
                  key={loc}
                  className="px-2 py-0.5 rounded bg-white text-brand-charcoal-dark font-bold border border-slate-200"
                >
                  {loc}
                </span>
              ))}
            </div>
            <span className="text-slate-500 font-normal hidden md:inline">
              (Tamil Nadu, India)
            </span>
          </div>
        </div>
      </div>

      {/* 3. Main Listings & Filters Section */}
      <Section id="property-catalog" spacing="md">
        <div className="space-y-8">
          {/* Residential Layout Plots Spotlight Banner */}
          <div className="bg-gradient-to-r from-purple-50 via-white to-emerald-50 border border-brand-violet-border/40 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden w-full max-w-full">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-brand-violet text-white flex items-center justify-center shrink-0 shadow-xs">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 className="text-xs sm:text-base font-bold text-slate-900">
                    Looking for Residential Layout Plots?
                  </h2>
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 shrink-0">
                    Verified Unsold
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 leading-relaxed">
                  Browse available plots in Senthoor Garden, Sri Vijayashakthi Nagar &amp; Om Sakthi Nagar.
                </p>
              </div>
            </div>
            <Link to="/estate/land-plots" className="shrink-0 w-full sm:w-auto">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />} className="w-full sm:w-auto">
                View Available Land Plots
              </Button>
            </Link>
          </div>

          {/* Filters Bar */}
          <PropertyFilters
            filters={filtersFromUrl}
            onFilterChange={handleFilterChange}
            onClearFilters={handleClearFilters}
            totalResults={total}
            rejectedLocation={rejectedLocation}
          />

          {/* Listings Content Area */}
          {isLoading ? (
            <div className="py-16">
              <LoadingState
                size="lg"
                message="Loading verified property catalog from ZIMO Estate..."
              />
            </div>
          ) : error && !rejectedLocation ? (
            <div className="py-12">
              <ErrorState
                title="Unable to load property listings"
                message={error}
                onRetry={loadProperties}
              />
            </div>
          ) : propertiesList.length === 0 ? (
            <div className="py-12">
              <EmptyState
                title="No matching properties found"
                description={
                  rejectedLocation
                    ? `The requested location "${rejectedLocation}" is outside our verified service areas in Tamil Nadu. Please select an approved location.`
                    : 'We could not find any active verified listings matching your specific filter criteria. Try expanding your search or clearing active filters.'
                }
                actionLabel="Clear All Filters"
                onAction={handleClearFilters}
              />
            </div>
          ) : (
            <div className="space-y-8">
              {/* Responsive Cards Grid: 1 col mobile, 2 col tablet, 3 col desktop */}
              <div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
                role="region"
                aria-label="Property Catalog Grid"
              >
                {propertiesList.map((prop) => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    onViewDetails={handleOpenDetails}
                  />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <nav
                  className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4"
                  aria-label="Property Listings Pagination"
                >
                  <span className="text-xs text-slate-500">
                    Page <strong className="text-brand-charcoal-dark">{page}</strong> of{' '}
                    <strong className="text-brand-charcoal-dark">{totalPages}</strong> ({total} total properties)
                  </span>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handlePageChange(page - 1)}
                      disabled={page <= 1}
                    >
                      Previous
                    </Button>

                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                        <button
                          key={pNum}
                          type="button"
                          onClick={() => handlePageChange(pNum)}
                          className={`min-w-[44px] min-h-[44px] lg:w-9 lg:h-9 lg:min-w-0 lg:min-h-0 rounded-lg text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet ${
                            pNum === page
                              ? 'bg-brand-violet text-white'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                          aria-current={pNum === page ? 'page' : undefined}
                          aria-label={`Go to page ${pNum}`}
                        >
                          {pNum}
                        </button>
                      ))}
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handlePageChange(page + 1)}
                      disabled={page >= totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </nav>
              )}
            </div>
          )}
        </div>
      </Section>

      {/* 4. Property Detail & Enquiry Modal */}
      {selectedProperty && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-property-title"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm p-3 sm-wide:p-6 flex items-start md:items-center justify-center animate-in fade-in duration-150"
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] md:max-h-[90dvh] flex flex-col">
            {/* Modal Header */}
            <div className="p-4 sm-wide:p-6 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50 shrink-0">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-brand-violet text-white">
                    {selectedProperty.id}
                  </span>
                  <span className="text-xs font-semibold text-brand-violet">
                    {selectedProperty.category} • For {selectedProperty.transactionType}
                  </span>
                </div>
                <h2
                  id="modal-property-title"
                  className="text-base sm-wide:text-xl font-bold text-brand-charcoal-dark break-words"
                >
                  {selectedProperty.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProperty(null)}
                className="w-11 h-11 lg:w-9 lg:h-9 shrink-0 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
                aria-label="Close property details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 sm-wide:p-6 space-y-6 flex-1 overflow-y-auto overscroll-contain">
              {/* Image Preview */}
              <div className="aspect-video rounded-xl overflow-hidden bg-slate-100">
                <img
                  src={selectedProperty.mainImage}
                  alt={`${selectedProperty.title} in ${selectedProperty.location}, Tamil Nadu`}
                  width={800}
                  height={450}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 sm-wide:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block font-medium">Location</span>
                  <strong className="text-brand-charcoal-dark text-sm">
                    {selectedProperty.location}, TN
                  </strong>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block font-medium">Land Area</span>
                  <strong className="text-brand-charcoal-dark text-sm">
                    {selectedProperty.landArea.toLocaleString()} {selectedProperty.areaUnit}
                  </strong>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 col-span-2 sm:col-span-1">
                  <span className="text-slate-400 block font-medium">Price / Terms</span>
                  <strong className="text-brand-charcoal-dark text-sm">
                    {selectedProperty.priceDisplay || '[Price on Request]'}
                  </strong>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Property Description
                </h3>
                <p className="text-xs sm:text-sm text-brand-charcoal-light leading-relaxed">
                  {selectedProperty.description || selectedProperty.shortDescription}
                </p>
              </div>

              {/* Features List */}
              {selectedProperty.features && selectedProperty.features.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Survey & Title Highlights
                  </h3>
                  <div className="grid grid-cols-1 sm-wide:grid-cols-2 gap-2 text-xs">
                    {selectedProperty.features.map((feat, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50/60 border border-emerald-100 text-emerald-950"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Direct Enquiry Form */}
              <div className="pt-4 border-t border-slate-200 space-y-4">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-brand-violet" />
                  <h3 className="text-sm font-bold text-brand-charcoal-dark">
                    Submit Site Inspection & Title Enquiry
                  </h3>
                </div>

                {enquirySuccess ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block mb-0.5">Enquiry Received Successfully:</span>
                      <p>
                        Thank you for your interest. A representative from the ZIMO Estate desk ({selectedProperty.location} zone) will review your request and get in touch.
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitEnquiry} className="space-y-3">
                    {enquiryError && (
                      <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                        {enquiryError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm-wide:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="modal-name" className="text-xs font-medium text-slate-700 block mb-1">
                          Full Name *
                        </label>
                        <input
                          id="modal-name"
                          type="text"
                          required
                          value={enquiryName}
                          onChange={(e) => setEnquiryName(e.target.value)}
                          placeholder="Your name"
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-violet"
                        />
                      </div>

                      <div>
                        <label htmlFor="modal-phone" className="text-xs font-medium text-slate-700 block mb-1">
                          Phone Number *
                        </label>
                        <input
                          id="modal-phone"
                          type="tel"
                          required
                          value={enquiryPhone}
                          onChange={(e) => setEnquiryPhone(e.target.value)}
                          placeholder="10-digit mobile"
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-violet"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="modal-email" className="text-xs font-medium text-slate-700 block mb-1">
                        Email Address *
                      </label>
                      <input
                        id="modal-email"
                        type="email"
                        required
                        value={enquiryEmail}
                        onChange={(e) => setEnquiryEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-violet"
                      />
                    </div>

                    <div>
                      <label htmlFor="modal-message" className="text-xs font-medium text-slate-700 block mb-1">
                        Message / Query
                      </label>
                      <textarea
                        id="modal-message"
                        rows={2}
                        value={enquiryMessage}
                        onChange={(e) => setEnquiryMessage(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-violet"
                      />
                    </div>

                    <div className="pt-2 flex justify-end">
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        disabled={enquirySubmitting}
                      >
                        {enquirySubmitting ? 'Sending Enquiry...' : 'Submit Property Enquiry'}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Properties;
