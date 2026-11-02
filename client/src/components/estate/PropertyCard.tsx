import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Maximize2, Tag, ArrowRight } from 'lucide-react';
import type { PropertyListing } from '../../../../shared/types';
import { ResponsiveImage } from '../common/ResponsiveImage';
import { Button } from '../common/Button';

export interface PropertyCardProps {
  property: PropertyListing;
  onViewDetails?: (property: PropertyListing) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onViewDetails,
}) => {
  const transactionColorMap: Record<string, string> = {
    Sale: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Rent: 'bg-blue-50 text-blue-800 border-blue-200',
    Lease: 'bg-purple-50 text-brand-violet border-purple-200',
  };

  const transactionBadge =
    transactionColorMap[property.transactionType] ||
    'bg-slate-100 text-slate-800 border-slate-200';

  // Format price if present
  const formattedPrice = property.price !== undefined
    ? new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
      }).format(property.price)
    : null;

  return (
    <article
      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-subtle hover:shadow-card hover:border-brand-violet-border transition-all duration-200 flex flex-col justify-between group"
      aria-labelledby={`prop-title-${property.id}`}
    >
      <div>
        {/* Main Image with aspect-video and fallback */}
        <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
          <ResponsiveImage
            src={property.mainImage}
            alt={`${property.title} in ${property.location}, Tamil Nadu`}
            aspectRatio="auto"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            fallbackText="Property preview photo unavailable"
          />

          {/* Top Overlay Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center">
            {/* Transaction Type Badge (Sale/Rent/Lease) */}
            <span
              className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md border shadow-xs backdrop-blur-md ${transactionBadge}`}
            >
              For {property.transactionType}
            </span>

            {/* DEMO Tag */}
            {property.isDemo && (
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-400 text-amber-950 shadow-xs">
                DEMO
              </span>
            )}
          </div>

          {/* Location Badge bottom overlay */}
          <div className="absolute bottom-3 left-3 bg-brand-charcoal-dark/90 backdrop-blur-md text-white text-[11px] font-medium px-2.5 py-1 rounded-md flex items-center gap-1 shadow-sm">
            <MapPin className="w-3 h-3 text-purple-300" aria-hidden="true" />
            <span>{property.location}, TN</span>
          </div>

          {/* Property ID badge top right */}
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md text-slate-700 text-[10px] font-mono font-semibold px-2 py-0.5 rounded border border-slate-200 shadow-xs">
            {property.id}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Category Tag */}
          <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-violet">
            <Tag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{property.category}</span>
          </div>

          {/* Property Title */}
          <div>
            <h3
              id={`prop-title-${property.id}`}
              className="text-lg font-bold text-brand-charcoal-dark line-clamp-2 group-hover:text-brand-violet transition-colors"
            >
              <Link to={`/estate/properties/${property.id}`} className="hover:underline focus:outline-none">
                {property.title}
              </Link>
            </h3>
            {property.addressSummary && (
              <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                {property.addressSummary}
              </p>
            )}
          </div>

          {/* Land Area + Unit */}
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs text-brand-charcoal">
            <Maximize2 className="w-4 h-4 text-brand-violet shrink-0" aria-hidden="true" />
            <span className="font-semibold text-brand-charcoal-dark">
              {property.landArea.toLocaleString()} {property.areaUnit}
            </span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-500 truncate">
              Land / Parcel Area
            </span>
          </div>

          {/* Short Description */}
          <p className="text-xs sm:text-sm text-brand-charcoal-muted line-clamp-2 leading-relaxed">
            {property.shortDescription}
          </p>

          {/* Price / Rent / Lease Terms */}
          <div className="pt-2 border-t border-slate-100 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Pricing & Terms
            </span>
            {formattedPrice ? (
              <div className="text-base sm:text-lg font-extrabold text-brand-charcoal-dark">
                {formattedPrice}
                {property.transactionType !== 'Sale' && (
                  <span className="text-xs font-normal text-slate-500 ml-1">
                    / term
                  </span>
                )}
              </div>
            ) : property.priceDisplay ? (
              <div className="text-sm font-bold text-brand-violet">
                {property.priceDisplay}
              </div>
            ) : (
              <div className="text-xs font-medium text-amber-800 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                [Price on Request / Owner to Confirm]
              </div>
            )}

            {/* Rent or Lease terms if supplied */}
            {property.rentLeaseTerms && (
              <p className="text-[11px] text-slate-500 line-clamp-1 italic">
                {property.rentLeaseTerms}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Card Footer: View Details Button */}
      <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 border-t border-slate-100 flex items-center justify-between gap-3">
        <span className="text-[11px] text-slate-400 font-mono">
          ID: {property.id}
        </span>
        {onViewDetails ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onViewDetails(property)}
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            className="w-auto"
          >
            View Details
          </Button>
        ) : (
          <Link to={`/estate/properties/${property.id}`}>
            <Button
              variant="secondary"
              size="sm"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              className="w-auto"
            >
              View Details
            </Button>
          </Link>
        )}
      </div>
    </article>
  );
};

export default PropertyCard;
