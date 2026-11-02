import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';

export interface ResponsiveImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  aspectRatio?: 'square' | 'video' | 'portrait' | 'auto';
  fallbackText?: string;
}

export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  src,
  alt,
  aspectRatio = 'auto',
  fallbackText = 'Image unavailable',
  className = '',
  loading = 'lazy',
  ...props
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const aspectClass = {
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[3/4]',
    auto: '',
  }[aspectRatio];

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full bg-slate-100 border border-slate-200 rounded-lg flex flex-col items-center justify-center p-4 text-slate-400 gap-2 ${aspectClass} ${className}`}
      >
        <ImageOff className="w-6 h-6 stroke-[1.5]" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-500">{fallbackText}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${aspectClass} ${className}`}>
      {!isLoaded && (
        <div
          className="absolute inset-0 bg-slate-200 animate-pulse rounded-lg"
          aria-hidden="true"
        />
      )}
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        {...props}
      />
    </div>
  );
};

export default ResponsiveImage;

