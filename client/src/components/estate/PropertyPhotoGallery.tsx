import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';
import { ResponsiveImage } from '../common/ResponsiveImage';

export interface PropertyPhotoGalleryProps {
  images: string[];
  title: string;
}

export const PropertyPhotoGallery: React.FC<PropertyPhotoGalleryProps> = ({
  images,
  title,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const galleryImages = images && images.length > 0
    ? images
    : ['https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80'];

  const handleNext = () => {
    setSelectedIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  // Keyboard navigation (ArrowLeft & ArrowRight)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    }
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      role="region"
      aria-label={`${title} photo gallery. Use left and right arrow keys to navigate.`}
      className="space-y-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet rounded-2xl"
    >
      {/* Main Image Stage */}
      <div className="relative aspect-[16/10] sm:aspect-[16/9] bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 shadow-subtle group">
        <ResponsiveImage
          key={galleryImages[selectedIndex]}
          src={galleryImages[selectedIndex]}
          alt={`${title} - Photo ${selectedIndex + 1} of ${galleryImages.length}`}
          loading={selectedIndex === 0 ? 'eager' : 'lazy'}
          width={1200}
          height={750}
          aspectRatio="auto"
          className="w-full h-full object-cover"
        />

        {/* Counter Badge */}
        <div className="absolute top-4 right-4 bg-black/75 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5 shadow-md">
          <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {selectedIndex + 1} / {galleryImages.length}
          </span>
        </div>

        {/* Previous Button (if multiple images) */}
        {galleryImages.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 backdrop-blur-md text-brand-charcoal-dark shadow-md flex items-center justify-center opacity-90 hover:opacity-100 hover:bg-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet"
            aria-label="Previous photo"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        )}

        {/* Next Button (if multiple images) */}
        {galleryImages.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 backdrop-blur-md text-brand-charcoal-dark shadow-md flex items-center justify-center opacity-90 hover:opacity-100 hover:bg-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet"
            aria-label="Next photo"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Thumbnails Row (Keyboard Accessible) */}
      {galleryImages.length > 1 && (
        <div
          role="tablist"
          aria-label="Photo thumbnails"
          className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-thin"
        >
          {galleryImages.map((img, idx) => (
            <button
              key={idx}
              role="tab"
              aria-selected={idx === selectedIndex}
              aria-label={`View photo ${idx + 1}`}
              onClick={() => setSelectedIndex(idx)}
              className={`relative shrink-0 w-20 sm:w-24 aspect-[16/10] rounded-lg overflow-hidden border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet ${
                idx === selectedIndex
                  ? 'border-brand-violet ring-2 ring-brand-violet/20 scale-105'
                  : 'border-slate-200 opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={img}
                alt={`${title} photo thumbnail ${idx + 1}`}
                width={96}
                height={60}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default PropertyPhotoGallery;
