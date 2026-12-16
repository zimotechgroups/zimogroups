import React, { useState } from 'react';

export interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'hero';
  showText?: boolean;
  showSubtitle?: boolean;
  className?: string;
}

/**
 * Reusable official ZIMO Groups Logo component
 * 
 * STRICT BRAND COMPLIANCE:
 * - Uses ONLY the byte-for-byte official ZIMO silver metallic logo asset.
 * - Preserves circular metallic look, aspect ratio (locked), and original background.
 * - Never recolors, stretches, crops, filters, or modifies the image.
 * - Meaningful alt text provided for screen readers and SEO.
 */
export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showText = false,
  showSubtitle = false,
  className = '',
}) => {
  const [loadError, setLoadError] = useState(false);

  // Exact height constraints with aspect ratio locking
  const sizeMap = {
    sm: 'h-9 w-auto max-w-[42px]',
    md: 'h-10 sm:h-11 md:h-12 w-auto max-w-[48px] md:max-w-[56px]',
    lg: 'h-14 md:h-16 w-auto max-w-[66px] md:max-w-[74px]',
    hero: 'h-20 md:h-24 w-auto max-w-[94px] md:max-w-[110px]',
  };

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none min-w-0 ${className}`}>
      {!loadError ? (
        <img
          src="/images/zimo-logo.png"
          alt="ZIMO Groups"
          width={643}
          height={568}
          className={`${sizeMap[size]} object-contain shrink-0`}
          onError={() => setLoadError(true)}
          loading="eager"
          decoding="async"
          fetchPriority={size === 'md' || size === 'lg' ? 'high' : 'auto'}
        />
      ) : (
        /* Accessible fallback placeholder if image cannot be loaded */
        <div
          role="img"
          aria-label="ZIMO Groups official logo fallback"
          className="w-12 h-12 rounded-full bg-brand-charcoal-dark border border-brand-charcoal-muted flex items-center justify-center font-bold text-white text-base shadow-inner"
        >
          Z
        </div>
      )}

      {showText && (
        <div className="flex flex-col" aria-hidden="true">
          <span className="font-extrabold tracking-wider text-white text-base leading-tight uppercase font-sans">
            ZIMO Groups{' '}
          </span>
          <span className="text-[10px] tracking-widest text-slate-300 uppercase font-medium">
            Corporate Portal
          </span>
        </div>
      )}

      {showSubtitle && !showText && (
        <div className="hidden sm:flex flex-col border-l border-slate-700 pl-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-purple-400">
            Corporate{' '}
          </span>
          <span className="text-[10px] text-slate-400 font-medium">
            Tamil Nadu, India
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;
