import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Maximize2, Compass, MessageSquare, ShieldCheck } from 'lucide-react';
import type { LandPlot } from '../../../../shared/types';
import { ResponsiveImage } from '../common/ResponsiveImage';
import { Button } from '../common/Button';

export interface LandPlotCardProps {
  plot: LandPlot;
  onEnquire?: (plot: LandPlot) => void;
}

export const LandPlotCard: React.FC<LandPlotCardProps> = ({ plot, onEnquire }) => {
  const layoutColors: Record<string, string> = {
    'Senthoor Garden': 'bg-emerald-50 text-emerald-800 border-emerald-200',
    'Sri Vijayashakthi Nagar': 'bg-purple-50 text-brand-violet border-purple-200',
    'Om Sakthi Nagar': 'bg-blue-50 text-blue-800 border-blue-200',
  };

  const layoutBadge = layoutColors[plot.layoutName] || 'bg-slate-50 text-slate-800 border-slate-200';

  return (
    <article
      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-subtle hover:shadow-card hover:border-brand-violet-border transition-all duration-200 flex flex-col justify-between group"
      aria-labelledby={`plot-title-${plot.id}`}
    >
      <div>
        {/* Main Image with aspect ratio and fallback */}
        <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
          <ResponsiveImage
            src={plot.propertyImages[0] || plot.layoutMap}
            alt={`${plot.layoutName} Plot #${plot.plotNumber} in ${plot.district}, Tamil Nadu`}
            width={640}
            height={400}
            aspectRatio="auto"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            fallbackText="Plot photograph unavailable"
          />

          {/* Top Overlay Badges */}
          <div className="absolute top-3 left-3 pr-20 flex flex-wrap gap-1.5 items-center">
            {/* Layout Name Badge */}
            <span
              className={`text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-md border shadow-xs backdrop-blur-md ${layoutBadge}`}
            >
              {plot.layoutName}
            </span>

            {/* Verified Available Tag */}
            <span className="text-[10px] font-black tracking-wider px-2 py-0.5 rounded bg-emerald-700 text-white shadow-xs flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              Available
            </span>
          </div>

          {/* Plot Number badge top right */}
          <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md text-slate-800 text-xs font-heading font-black px-2.5 py-1 rounded-md border border-slate-200 shadow-xs">
            Plot #{plot.plotNumber}
          </div>

          {/* Location Badge bottom overlay */}
          <div className="absolute bottom-3 left-3 bg-brand-charcoal-dark/90 backdrop-blur-md text-white text-[11px] font-medium px-2.5 py-1 rounded-md flex items-center gap-1 shadow-sm">
            <MapPin className="w-3 h-3 text-purple-300" aria-hidden="true" />
            <span>{plot.village || plot.taluk}, {plot.district}</span>
          </div>
        </div>

        {/* Card Content Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Header Title */}
          <div>
            <h3
              id={`plot-title-${plot.id}`}
              className="text-base sm:text-lg font-bold text-brand-charcoal-dark leading-snug group-hover:text-brand-violet transition-colors"
            >
              {plot.layoutName} - Plot #{plot.plotNumber}
            </h3>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
              {plot.propertyDescription}
            </p>
          </div>

          {/* Key Metric Highlights Grid */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
            {/* Total Area */}
            <div className="flex items-center gap-1.5 text-slate-700">
              <Maximize2 className="w-3.5 h-3.5 text-brand-violet shrink-0" aria-hidden="true" />
              <span className="font-semibold">{plot.totalAreaSqFt.toLocaleString('en-IN')} sq.ft</span>
            </div>

            {/* Facing Direction */}
            <div className="flex items-center gap-1.5 text-slate-700">
              <Compass className="w-3.5 h-3.5 text-brand-violet shrink-0" aria-hidden="true" />
              <span className="truncate">{plot.facingDirection || 'Contact for Details'}</span>
            </div>
          </div>

          {/* Price / Valuation Display */}
          <div className="pt-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">
              Offering Price
            </span>
            <div className="text-lg font-extrabold text-brand-charcoal-dark font-mono mt-0.5">
              {plot.priceDisplay || (plot.price ? `₹${plot.price.toLocaleString('en-IN')}` : 'Contact for Price')}
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer: Enquiry Action */}
      <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 border-t border-slate-100 flex items-center justify-between gap-2">
        {onEnquire ? (
          <Button
            variant="primary"
            size="sm"
            onClick={() => onEnquire(plot)}
            leftIcon={<MessageSquare className="w-3.5 h-3.5" />}
            className="w-full justify-center"
            title={`Enquire about Plot #${plot.plotNumber} to know about this place`}
          >
            Enquiry to Know About This Place
          </Button>
        ) : (
          <Link to={`/contact?subject=Enquiry on Plot #${plot.plotNumber} (${plot.layoutName})`} className="w-full">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<MessageSquare className="w-3.5 h-3.5" />}
              className="w-full justify-center"
              title={`Enquire about Plot #${plot.plotNumber} to know about this place`}
            >
              Enquiry to Know About This Place
            </Button>
          </Link>
        )}
      </div>
    </article>
  );
};

export default LandPlotCard;

