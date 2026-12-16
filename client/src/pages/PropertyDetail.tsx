import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Maximize2,
  Tag,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Share2,
  Check,
} from 'lucide-react';
import type { PropertyListing } from '../../../shared/types';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { Button } from '../components/common/Button';
import { LoadingState } from '../components/common/LoadingState';
import { EmptyState } from '../components/common/EmptyState';
import { PropertyPhotoGallery } from '../components/estate/PropertyPhotoGallery';
import { PropertyEnquiryForm } from '../components/estate/PropertyEnquiryForm';
import { SEO } from '../components/common/SEO';
import { fetchPropertyById } from '../api/properties';
import {
  buildBreadcrumbSchema,
  buildPropertySchema,
  resolveSiteOrigin,
} from '../utils/seoSchemas';

export const PropertyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [isLoading, setIsLoading] = useState(true);
  const [property, setProperty] = useState<PropertyListing | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setErrorMessage(null);

    if (!id) {
      setIsLoading(false);
      setErrorMessage('No property reference ID specified.');
      return;
    }

    fetchPropertyById(id)
      .then((res) => {
        if (!isMounted) return;
        if (res.success && res.data) {
          setProperty(res.data);
          setErrorMessage(null);
        } else {
          setProperty(null);
          setErrorMessage(
            res.error || `Property "${id}" was not found or is currently unpublished.`
          );
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setProperty(null);
        setErrorMessage(err instanceof Error ? err.message : 'Error fetching property');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const handleScrollToEnquiry = () => {
    const elem = document.getElementById('enquiry-section');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // 1. Loading State
  if (isLoading) {
    return (
      <div className="py-24 max-w-7xl mx-auto px-4">
        <LoadingState
          size="lg"
          message={`Loading specifications for property reference ${id || ''}...`}
        />
      </div>
    );
  }

  // 2. Not-Found / Unpublished State
  if (!property || errorMessage) {
    return (
      <div className="py-16 max-w-4xl mx-auto px-4 space-y-6">
        <SEO
          title="Property Listing Unavailable | ZIMO Estate"
          description="The requested property listing was not found or is currently unpublished."
          canonicalPath={id ? `/estate/properties/${id}` : '/estate/properties'}
          noIndex={true}
        />
        <div className="pt-4">
          <Link
            to="/estate/properties"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-violet hover:text-brand-violet-hover transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Property Listings</span>
          </Link>
        </div>

        <h1 className="text-2xl sm:text-3xl font-heading font-bold text-gray-900">
          Property Listing Unavailable
        </h1>

        <EmptyState
          icon={<AlertTriangle className="w-8 h-8 text-amber-600" />}
          title="Property Reference Not Found or Unpublished"
          description={
            errorMessage ||
            `The requested property reference "${id}" is either non-existent or has not received published status. ZIMO Estate operates all over Tamil Nadu.`
          }
          actionLabel="Browse Verified Listings"
          onAction={() => {
            window.location.href = '/estate/properties';
          }}
        />
      </div>
    );
  }

  const transactionColorMap: Record<string, string> = {
    Sale: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Rent: 'bg-blue-50 text-blue-800 border-blue-200',
    Lease: 'bg-purple-50 text-brand-violet border-purple-200',
  };

  const transactionBadge =
    transactionColorMap[property.transactionType] ||
    'bg-slate-100 text-slate-800 border-slate-200';

  const formattedPrice =
    property.price !== undefined
      ? new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 0,
        }).format(property.price)
      : null;

  const origin = resolveSiteOrigin();
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'Our Companies', href: '/companies' },
    { label: 'ZIMO Estate', href: '/companies/estate' },
    { label: 'Property Listings', href: '/estate/properties' },
    { label: property.id.replace(/^DEMO-/, ''), href: `/estate/properties/${property.id}` },
  ];

  return (
    <div className="space-y-0">
      <SEO
        title={`${property.title} in ${property.location}, TN | ZIMO Estate`}
        description={`${property.title} in ${property.location}, Tamil Nadu. Verified ${property.category} parcel available for ${property.transactionType}.`}
        canonicalPath={`/estate/properties/${property.id}`}
        ogType="article"
        ogImage={property.mainImage || property.images?.[0]?.url}
        ogImageAlt={`${property.title} in ${property.location}, Tamil Nadu`}
        schema={[
          buildPropertySchema(property, origin),
          buildBreadcrumbSchema(breadcrumbItems, origin, `/estate/properties/${property.id}`),
        ]}
      />
      {/* Reusable PageHero with Single H1 and Breadcrumbs */}
      <PageHero
        badge={`Verified Listing • ${property.location}, TN`}
        title={property.title}
        subtitle={`${property.category} parcel available for ${property.transactionType} in ${property.location}, Tamil Nadu.`}
        breadcrumb={breadcrumbItems}
        actions={
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <Button
              variant="primary"
              size="md"
              onClick={handleScrollToEnquiry}
              className="w-full sm:w-auto"
            >
              Enquire About This Property
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={handleShare}
              leftIcon={copiedShare ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
              className="w-full sm:w-auto bg-white text-brand-charcoal-dark hover:bg-gray-100 border border-gray-300 shadow-xs"
            >
              {copiedShare ? 'Link Copied!' : 'Share'}
            </Button>
          </div>
        }
      />

      {/* Main Detail Content Section */}
      <Section id="property-detail-body" spacing="md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column: Photo Gallery + Overview + Survey Highlights (7 cols) */}
          <div className="lg:col-span-7 space-y-8">
            {/* 1. Keyboard-Accessible Photo Gallery */}
            <PropertyPhotoGallery
              images={property.galleryImages || [property.mainImage]}
              title={property.title}
            />

            {/* 2. Key Attributes Badges Strip */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span
                className={`text-xs uppercase font-bold tracking-wider px-3 py-1.5 rounded-lg border ${transactionBadge}`}
              >
                For {property.transactionType}
              </span>

              <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-brand-violet" />
                <span>{property.category}</span>
              </span>

              <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-brand-violet-surface text-brand-violet border border-brand-violet-border flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>{property.location}, Tamil Nadu</span>
              </span>
            </div>

            {/* 3. Comprehensive Description */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4 shadow-subtle">
              <h2 className="text-lg font-bold text-brand-charcoal-dark border-b border-slate-100 pb-3">
                Property Overview & Survey Details
              </h2>
              <div className="text-xs sm:text-sm text-brand-charcoal-light leading-relaxed space-y-3">
                <p>{property.description || property.shortDescription}</p>
                {property.addressSummary && (
                  <p className="text-xs text-slate-500 italic">
                    Location Corridor: {property.addressSummary}
                  </p>
                )}
              </div>
            </div>

            {/* 4. Verified Highlights & Municipal Approvals */}
            {property.features && property.features.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4 shadow-subtle">
                <h2 className="text-base font-bold text-brand-charcoal-dark flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-brand-violet" />
                  <span>Verified Land & Title Features</span>
                </h2>
                <div className="grid grid-cols-1 sm-wide:grid-cols-2 gap-3">
                  {property.features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-brand-charcoal-dark font-medium"
                    >
                      <CheckCircle2 className="w-4 h-4 text-brand-violet shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Pricing & Specifications Summary Card + Enquiry Form (5 cols) */}
          <div className="lg:col-span-5 space-y-8">
            {/* Quick Specs & Pricing Box */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <span className="text-xs font-mono font-semibold text-slate-500">
                  ID: {property.id.replace(/^DEMO-/, '')}
                </span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                  Verified Active
                </span>
              </div>

              {/* Price Display */}
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                  Asking Price / Lease Rate
                </span>
                {formattedPrice ? (
                  <div className="text-2xl sm:text-3xl font-black text-brand-charcoal-dark">
                    {formattedPrice}
                    {property.transactionType !== 'Sale' && (
                      <span className="text-sm font-normal text-slate-500 ml-1">
                        / term
                      </span>
                    )}
                  </div>
                ) : property.priceDisplay ? (
                  <div className="text-xl font-bold text-brand-violet">
                    {property.priceDisplay}
                  </div>
                ) : (
                  <div className="text-sm font-medium text-amber-800 bg-amber-50 p-3 rounded-lg border border-amber-200">
                    Price on Request
                  </div>
                )}

                {property.rentLeaseTerms && (
                  <p className="text-xs text-slate-600 italic pt-1">
                    Terms: {property.rentLeaseTerms}
                  </p>
                )}
              </div>

              {/* Land Area Metric */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Maximize2 className="w-5 h-5 text-brand-violet" />
                  <div>
                    <span className="text-[11px] text-slate-600 block">Survey Land Area</span>
                    <strong className="text-sm sm:text-base text-brand-charcoal-dark">
                      {property.landArea.toLocaleString()} {property.areaUnit}
                    </strong>
                  </div>
                </div>
                <span className="text-xs font-semibold text-brand-violet bg-white px-2.5 py-1 rounded border border-slate-200">
                  {property.category}
                </span>
              </div>

              {/* Location Verification Badge */}
              <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 text-xs text-purple-950 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-brand-violet">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Approved Service Zone</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Strict territorial mandate: Property is physically located and verified within <strong>{property.location}</strong>, Tamil Nadu.
                </p>
              </div>

              <div className="pt-2">
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleScrollToEnquiry}
                  className="w-full text-center justify-center"
                >
                  Schedule Site Inspection
                </Button>
              </div>
            </div>

            {/* Embedded Accessible Enquiry Form */}
            <PropertyEnquiryForm property={property} />
          </div>
        </div>
      </Section>
    </div>
  );
};

export default PropertyDetail;
