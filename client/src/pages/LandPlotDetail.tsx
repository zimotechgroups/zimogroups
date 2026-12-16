import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Maximize2,
  Compass,
  Road,
  FileText,
  ShieldCheck,
  ArrowLeft,
  ExternalLink,
  Phone,
  Mail,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type { LandPlot } from '../../../shared/types';
import { landApi } from '../api/land';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { Button } from '../components/common/Button';
import { ResponsiveImage } from '../components/common/ResponsiveImage';
import { LoadingState } from '../components/common/LoadingState';
import { SEO } from '../components/common/SEO';
import {
  buildBreadcrumbSchema,
  buildLandPlotSchema,
  resolveSiteOrigin,
} from '../utils/seoSchemas';
import { GoogleMapView } from '../components/common/GoogleMapView';

export const LandPlotDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [plot, setPlot] = useState<LandPlot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Inline Enquiry Form State
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [hpWebsite, setHpWebsite] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [enquirySuccessId, setEnquirySuccessId] = useState<string | null>(null);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPlot = async () => {
      if (!id) return;
      setIsLoading(true);
      setError(null);
      try {
        const res = await landApi.getPublicPlotById(id);
        if (res.success && res.data) {
          setPlot(res.data);
          setMessage(`I am interested in scheduling a site inspection or receiving survey documentation for Plot #${res.data.plotNumber} in ${res.data.layoutName}.`);
        } else {
          setError(res.error || 'This land plot is either not available, has already been reserved/sold, or does not exist.');
        }
      } catch (err: any) {
        setError(err?.message || 'Failed to retrieve property details.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPlot();
  }, [id]);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plot) return;
    setEnquiryError(null);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setEnquiryError('Please enter a valid full name.');
      return;
    }

    const cleanMobile = mobileNumber.replace(/\D/g, '');
    if (cleanMobile.length !== 10) {
      setEnquiryError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setEnquiryError('Please provide a valid email address.');
      return;
    }

    if (!consent) {
      setEnquiryError('You must agree to be contacted regarding this property enquiry.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await landApi.submitEnquiry({
        plotId: plot.id,
        fullName: fullName.trim(),
        mobileNumber: cleanMobile,
        email: email.trim(),
        interestedLayout: plot.layoutName,
        interestedPlotNumber: plot.plotNumber,
        message: message.trim() || undefined,
        consent: true,
        hp_website: hpWebsite,
      });

      if (res.success && res.data) {
        setEnquirySuccessId(res.data.referenceId || res.data.enquiryId);
      } else {
        setEnquiryError(res.error || 'Failed to submit enquiry. Please try again.');
      }
    } catch (err: any) {
      setEnquiryError(err?.message || 'Network error while submitting enquiry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-24">
        <LoadingState message="Loading land plot details..." />
      </div>
    );
  }

  if (error || !plot) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center py-16 px-4">
        <SEO
          title="Plot Unavailable or Sold | ZIMO Estate"
          description="The requested residential plot is sold or unavailable."
          canonicalPath={id ? `/estate/land-plots/${id}` : '/estate/land-plots'}
          noIndex={true}
        />
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 shadow-subtle">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 mx-auto flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Plot Unavailable or Sold</h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            {error || 'The requested plot is not currently available for public sale or enquiry.'}
          </p>
          <div className="pt-2">
            <Link to="/estate/land-plots">
              <Button variant="primary" size="md" className="w-full">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Return to Available Land Plots
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const allImages = [...plot.propertyImages];
  if (plot.layoutMap && !allImages.includes(plot.layoutMap)) {
    allImages.push(plot.layoutMap);
  }

  const formattedPrice =
    plot.priceVisible && plot.price && plot.price > 0
      ? `₹ ${plot.price.toLocaleString('en-IN')}`
      : plot.priceDisplay || 'Contact for Price';

  const pricePerSqFt =
    plot.priceVisible && plot.price && plot.price > 0 && plot.totalAreaSqFt > 0
      ? `(₹${Math.round(plot.price / plot.totalAreaSqFt).toLocaleString('en-IN')} / sq.ft)`
      : '';

  const coordsString = plot.coordinates
    ? `${plot.coordinates.lat}, ${plot.coordinates.lng}`
    : plot.googleMapsCoordinates || '';

  const hasVerifiedCoordinates =
    Boolean(coordsString) &&
    coordsString.includes(',') &&
    !coordsString.toLowerCase().includes('not') &&
    !coordsString.toLowerCase().includes('pending');

  const mapsUrl = hasVerifiedCoordinates
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordsString)}`
    : null;

  const origin = resolveSiteOrigin();
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'ZIMO Estate', href: '/companies/estate' },
    { label: 'Available Land Plots', href: '/estate/land-plots' },
    { label: `Plot #${plot.plotNumber}`, href: `/estate/land-plots/${plot.id}` },
  ];
  const primaryImage = allImages[0] || plot.propertyImages[0] || plot.layoutMap;

  return (
    <div className="space-y-0">
      <SEO
        title={`${plot.layoutName} Plot #${plot.plotNumber} in ${plot.district} | ZIMO Estate`}
        description={`Residential Plot #${plot.plotNumber} in ${plot.layoutName}, ${plot.village || plot.taluk}, ${plot.district}, Tamil Nadu. Verified unsold plot with ${plot.totalAreaSqFt} sq.ft.`}
        canonicalPath={`/estate/land-plots/${plot.id}`}
        ogType="article"
        ogImage={primaryImage}
        ogImageAlt={`${plot.layoutName} Plot #${plot.plotNumber} layout preview`}
        schema={[
          buildLandPlotSchema(plot, origin),
          buildBreadcrumbSchema(breadcrumbItems, origin, `/estate/land-plots/${plot.id}`),
        ]}
      />

      {/* Hero Header */}
      <PageHero
        badge={`${plot.layoutName} • Plot #${plot.plotNumber}`}
        title={`${plot.layoutName} – Plot #${plot.plotNumber}`}
        subtitle={`Verified available residential plot in ${plot.village || plot.taluk}, ${plot.district}, Tamil Nadu.`}
        breadcrumb={breadcrumbItems}
      />

      {/* Main Details Grid */}
      <Section id="plot-detail" bg="surface" spacing="md">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Visuals & Specifications (2 cols) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Gallery / Images */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-subtle p-4 space-y-4">
              <div className="relative aspect-[16/10] bg-slate-100 rounded-xl overflow-hidden">
                <ResponsiveImage
                  src={allImages[activeImageIndex] || plot.propertyImages[0] || plot.layoutMap}
                  alt={`${plot.layoutName} Plot #${plot.plotNumber} image ${activeImageIndex + 1}`}
                  aspectRatio="auto"
                  className="w-full h-full object-cover"
                  fallbackText="Image preview unavailable"
                />

                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-emerald-700 text-white shadow-xs flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified Available
                  </span>
                </div>

                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md text-slate-800 text-xs font-heading font-black px-3 py-1 rounded-md border border-slate-200">
                  Plot #{plot.plotNumber}
                </div>
              </div>

              {/* Thumbnails */}
              {allImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {allImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative w-20 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                        activeImageIndex === idx ? 'border-brand-violet ring-2 ring-brand-violet/20' : 'border-slate-200 opacity-70'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${plot.layoutName} Plot #${plot.plotNumber} thumbnail ${idx + 1}`}
                        width={80}
                        height={64}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                      {img === plot.layoutMap && (
                        <span className="absolute bottom-0 inset-x-0 bg-brand-charcoal-dark/90 text-white text-[9px] text-center font-bold py-0.5">
                          Layout Map
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm-wide:gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
                <div className="text-slate-500 text-[11px] font-semibold flex items-center gap-1">
                  <Maximize2 className="w-3.5 h-3.5 text-brand-violet" />
                  Total Area
                </div>
                <div className="text-lg font-bold text-slate-900 mt-1">
                  {plot.totalAreaSqFt.toLocaleString('en-IN')} <span className="text-xs font-normal text-slate-500">sq.ft</span>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
                <div className="text-slate-500 text-[11px] font-semibold flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 text-brand-violet" />
                  Facing
                </div>
                <div className="text-base font-bold text-slate-900 mt-1 truncate">
                  {plot.facingDirection || 'Contact for Details'}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
                <div className="text-slate-500 text-[11px] font-semibold flex items-center gap-1">
                  <Road className="w-3.5 h-3.5 text-brand-violet" />
                  Road Access
                </div>
                <div className="text-base font-bold text-slate-900 mt-1 truncate">
                  {plot.roadAccess || 'Not Provided'}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
                <div className="text-slate-500 text-[11px] font-semibold flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-brand-violet" />
                  Survey Number
                </div>
                <div className="text-base font-bold text-slate-900 mt-1 truncate">
                  {plot.surveyNumber || 'Not Provided'}
                </div>
              </div>
            </div>

            {/* Description Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-4">
              <h2 className="text-xl font-bold text-brand-charcoal-dark">Property Overview</h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {plot.propertyDescription || 'Contact ZIMO Estate for the detailed schedule and property highlights.'}
              </p>
            </div>

            {/* Detailed Specifications Table */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-5">
              <h2 className="text-xl font-bold text-brand-charcoal-dark">Full Property Specifications</h2>

              <div className="divide-y divide-slate-100 text-xs sm-wide:text-sm">
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium">Property ID</span>
                  <span className="font-mono font-bold text-slate-800 break-all">{plot.id}</span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium">Residential Layout</span>
                  <span className="font-bold text-slate-800">{plot.layoutName}</span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium">Plot Number</span>
                  <span className="font-bold text-brand-violet">Plot #{plot.plotNumber}</span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium">Total Area</span>
                  <span className="font-bold text-slate-800">{plot.totalAreaSqFt.toLocaleString('en-IN')} sq.ft</span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium">Dimensions (Length x Width)</span>
                  <span className="font-medium text-slate-800">
                    {plot.plotLength && plot.plotWidth
                      ? `${plot.plotLength} ft x ${plot.plotWidth} ft`
                      : 'Not Provided'}
                  </span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium">Facing Direction</span>
                  <span className="font-medium text-slate-800">{plot.facingDirection || 'Contact for Details'}</span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium">Road Access</span>
                  <span className="font-medium text-slate-800">{plot.roadAccess || 'Not Provided'}</span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium">Survey Number</span>
                  <span className="font-medium text-slate-800">{plot.surveyNumber || 'Not Provided'}</span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium">Village / Locality</span>
                  <span className="font-medium text-slate-800">{plot.village || 'Not Provided'}</span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium">Taluk</span>
                  <span className="font-medium text-slate-800">{plot.taluk || 'Not Provided'}</span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium">District</span>
                  <span className="font-medium text-slate-800">{plot.district}, {plot.state}</span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium">PIN Code</span>
                  <span className="font-medium text-slate-800">{plot.pinCode || 'Not Provided'}</span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium shrink-0">Full Address</span>
                  <span className="font-medium text-slate-800 sm-wide:text-right sm-wide:max-w-xs break-words">{plot.fullAddress || 'Contact for Details'}</span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium shrink-0">Nearby Landmarks</span>
                  <span className="font-medium text-slate-800 sm-wide:text-right sm-wide:max-w-xs break-words">{plot.nearbyLandmarks || 'Not Provided'}</span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium shrink-0">Verified Google Maps Coordinates</span>
                  <span className="font-medium text-slate-800 break-all">
                    {hasVerifiedCoordinates ? (
                      <a
                        href={mapsUrl!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-brand-violet hover:underline font-mono"
                      >
                        {coordsString}
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ) : (
                      'Not Provided'
                    )}
                  </span>
                </div>
                <div className="py-3 flex flex-col sm-wide:flex-row sm-wide:items-center sm-wide:justify-between gap-1 sm-wide:gap-4">
                  <span className="text-slate-500 font-medium">Availability Verification</span>
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Verified Unsold (No Pen Marking)
                  </span>
                </div>
              </div>
            </div>

            {/* Layout Map Section */}
            {plot.layoutMap && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-bold text-brand-charcoal-dark">
                      Original Layout Map – {plot.layoutName}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Official survey layout reference with approved road grid and plot distribution.
                    </p>
                  </div>
                  <a
                    href={plot.layoutMap}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-brand-violet hover:underline font-bold inline-flex items-center gap-1"
                  >
                    Open Full Image <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 p-2">
                  <img
                    src={plot.layoutMap}
                    alt={`${plot.layoutName} approved layout map`}
                    width={1200}
                    height={800}
                    loading="lazy"
                    decoding="async"
                    className="w-full max-h-[500px] object-contain rounded-lg"
                  />
                </div>
              </div>
            )}

            {/* Google Maps Location Section */}
            <GoogleMapView
              locationVerified={plot.locationVerified}
              coordinates={plot.coordinates}
              googleMapsCoordinates={plot.googleMapsCoordinates}
              searchReference={plot.googleMapsSearchRef}
              fullAddress={plot.fullAddress}
              layoutName={plot.layoutName}
              plotNumber={String(plot.plotNumber)}
            />
          </div>

          {/* Right Column: Pricing & Enquiry Form (1 col) */}
          <div className="space-y-6">
            {/* Price Box */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-4 lg:sticky lg:top-24 zimo-landscape-sticky-offset">
              <div>
                <span className="text-[11px] uppercase font-bold tracking-wider text-slate-500">
                  Offered Price
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-brand-violet mt-1">
                  {formattedPrice}
                </div>
                {pricePerSqFt && (
                  <div className="text-xs text-slate-500 font-medium mt-0.5">
                    {pricePerSqFt}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Direct registration & clear legal title</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Immediate site visit arranged with field officer</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Confined exclusively to approved regional hubs</span>
                </div>
              </div>

              {/* Enquiry Form */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <h3 className="font-bold text-slate-900 text-base">Schedule Site Visit / Inquire</h3>

                {enquirySuccessId ? (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-center space-y-3">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                    <h4 className="font-bold text-emerald-900 text-sm">Enquiry Registered</h4>
                    <p className="text-xs text-emerald-700 leading-relaxed">
                      Thank you! Your enquiry has been received. Our field advisory desk will contact you within 24 business hours.
                    </p>
                    <div className="bg-white p-2.5 rounded-md border border-emerald-200 text-xs font-mono font-bold text-emerald-800">
                      Ref: {enquirySuccessId}
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} className="space-y-3">
                    {enquiryError && (
                      <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{enquiryError}</span>
                      </div>
                    )}

                    {/* Honeypot */}
                    <div className="hidden" aria-hidden="true">
                      <input
                        type="text"
                        name="website"
                        value={hpWebsite}
                        onChange={(e) => setHpWebsite(e.target.value)}
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Your Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. S. Ramanathan"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Mobile Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Message / Questions
                      </label>
                      <textarea
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent resize-none"
                      />
                    </div>

                    <div className="flex items-start gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="privacyConsent"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-brand-violet focus:ring-brand-violet"
                      />
                      <label htmlFor="privacyConsent" className="text-[11px] text-slate-600 leading-tight">
                        I authorize ZIMO Estate to contact me regarding this plot inquiry under the terms of the{' '}
                        <Link to="/privacy" className="text-brand-violet underline">Privacy Policy</Link>.
                      </label>
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={isSubmitting}
                      className="w-full text-xs font-bold py-2.5"
                    >
                      {isSubmitting ? 'Submitting Enquiry...' : `Enquire for Plot #${plot.plotNumber}`}
                    </Button>
                  </form>
                )}
              </div>

              {/* Direct Desk Contact Info */}
              <div className="pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-2">
                <span className="font-bold text-slate-800 block">ZIMO Estate Advisory Desk</span>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-brand-violet" />
                  <span>+91 94432 00000 / Field Desk</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-brand-violet" />
                  <span>estate@zimogroups.com</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
};

export default LandPlotDetail;
