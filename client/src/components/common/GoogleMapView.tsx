import React from 'react';
import { MapPin, ExternalLink, Info } from 'lucide-react';

export interface GoogleMapViewProps {
  locationVerified?: boolean;
  coordinates?: { lat: number; lng: number };
  googleMapsCoordinates?: string;
  searchReference?: string;
  fullAddress?: string;
  layoutName?: string;
  plotNumber?: string;
  className?: string;
}

export const GoogleMapView: React.FC<GoogleMapViewProps> = ({
  locationVerified = false,
  coordinates,
  googleMapsCoordinates,
  searchReference,
  fullAddress,
  layoutName,
  plotNumber,
  className = '',
}) => {
  // Determine if coordinates are provided
  let lat: number | null = null;
  let lng: number | null = null;

  if (coordinates && typeof coordinates.lat === 'number' && typeof coordinates.lng === 'number') {
    lat = coordinates.lat;
    lng = coordinates.lng;
  } else if (googleMapsCoordinates && googleMapsCoordinates.includes(',')) {
    const parts = googleMapsCoordinates.split(',');
    const pLat = parseFloat(parts[0]);
    const pLng = parseFloat(parts[1]);
    if (!isNaN(pLat) && !isNaN(pLng)) {
      lat = pLat;
      lng = pLng;
    }
  }

  const hasVerifiedCoords = Boolean(locationVerified && lat !== null && lng !== null);

  // External Google Maps URLs
  const externalMapUrl = hasVerifiedCoords
    ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
    : searchReference
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchReference)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        fullAddress || `${layoutName || 'Tamil Nadu'}, India`
      )}`;

  // Embed URL for iframe (fallback embed mode)
  const embedUrl = hasVerifiedCoords
    ? `https://maps.google.com/maps?q=${lat},${lng}&hl=en&z=15&output=embed`
    : searchReference
    ? `https://maps.google.com/maps?q=${encodeURIComponent(searchReference)}&hl=en&z=13&output=embed`
    : null;

  return (
    <div className={`rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-subtle ${className}`}>
      {/* Map Header */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-brand-violet-surface text-brand-violet">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-brand-charcoal-dark">
              Google Maps Location
            </h4>
            <p className="text-[11px] text-slate-500">
              {hasVerifiedCoords
                ? `Verified Geolocation: ${lat?.toFixed(5)}, ${lng?.toFixed(5)}`
                : 'Verified Corridor Search Reference'}
            </p>
          </div>
        </div>

        <a
          href={externalMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-brand-charcoal hover:bg-slate-50 hover:text-brand-violet transition-colors"
        >
          <span>View on Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Map Content View */}
      {hasVerifiedCoords && embedUrl ? (
        <div className="relative aspect-video sm:aspect-[21/9] w-full bg-slate-100">
          <iframe
            title={`Google Map for ${layoutName || 'Property'} Plot ${plotNumber || ''}`}
            src={embedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="p-6 sm:p-8 text-center space-y-4 bg-gradient-to-b from-slate-50 to-white">
          <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 text-amber-600 mx-auto flex items-center justify-center">
            <Info className="w-6 h-6" />
          </div>

          <div className="max-w-md mx-auto space-y-2">
            <h5 className="text-sm font-bold text-slate-800">
              Exact map location will be updated soon.
            </h5>
            <p className="text-xs text-slate-500 leading-relaxed">
              In accordance with ZIMO Estate data governance, physical pinpoints are rendered only after on-site administrative GPS confirmation.
            </p>
            {searchReference && (
              <div className="mt-3 p-3 bg-purple-50/60 rounded-xl border border-purple-100 text-xs text-purple-900 font-medium">
                <span className="block text-[10px] uppercase font-bold text-brand-violet mb-0.5">
                  Official Search Reference:
                </span>
                {searchReference}
              </div>
            )}
          </div>

          <div className="pt-2">
            <a
              href={externalMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-brand-violet text-white hover:bg-brand-violet-hover transition-colors shadow-subtle"
            >
              <span>Search Area on Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      {/* Address & Corridor Footer Note */}
      {fullAddress && (
        <div className="px-4 py-3 bg-slate-50/80 border-t border-slate-100 text-[11px] text-slate-600 flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{fullAddress}</span>
        </div>
      )}
    </div>
  );
};

export default GoogleMapView;

