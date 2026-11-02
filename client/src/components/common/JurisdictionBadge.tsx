import React from 'react';
import { MapPin } from 'lucide-react';
import { ALLOWED_ESTATE_LOCATIONS, ALLOWED_ESTATE_STATE } from '../../../../shared/types';

export const JurisdictionBadge: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-brand-violet-surface text-brand-violet-dark border border-brand-violet-border ${className}`}
    >
      <MapPin className="w-3.5 h-3.5 text-brand-violet" />
      <span>
        Exclusive Service Region: <strong className="font-semibold">{ALLOWED_ESTATE_LOCATIONS.join(' • ')}</strong> ({ALLOWED_ESTATE_STATE})
      </span>
    </div>
  );
};

