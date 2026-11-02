import React, { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import type {
  PropertyListing,
  PropertyCategory,
  TransactionType,
  EstateLocation,
  PropertyPublishStatus,
  PropertyLifecycleStatus,
  PropertyImageMetadata,
} from '../../../../shared/types';
import {
  ALLOWED_ESTATE_LOCATIONS,
  PROPERTY_CATEGORIES,
  TRANSACTION_TYPES,
  PROPERTY_PUBLISH_STATUSES,
  PROPERTY_LIFECYCLE_STATUSES,
} from '../../../../shared/types';
import { Button } from '../../components/common/Button';
import { adminApi } from '../../api/admin';

interface PropertyFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  initialData?: PropertyListing | null;
}

export const PropertyFormModal: React.FC<PropertyFormModalProps> = ({
  isOpen,
  onClose,
  onSaved,
  initialData,
}) => {
  const isEditing = Boolean(initialData);

  // Form State
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState<EstateLocation>('Viluppuram');
  const [category, setCategory] = useState<PropertyCategory>('Commercial');
  const [transactionType, setTransactionType] = useState<TransactionType>('Sale');
  const [addressSummary, setAddressSummary] = useState('');
  const [landArea, setLandArea] = useState<string>('2400');
  const [areaUnit, setAreaUnit] = useState<'sq.ft' | 'acres' | 'ground' | 'cents'>('sq.ft');
  const [price, setPrice] = useState<string>('');
  const [priceDisplay, setPriceDisplay] = useState('');
  const [rentLeaseTerms, setRentLeaseTerms] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<PropertyPublishStatus>('draft');
  const [lifecycleStatus, setLifecycleStatus] = useState<PropertyLifecycleStatus>('Available');

  // Photo Management
  const [images, setImages] = useState<PropertyImageMetadata[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageAlt, setNewImageAlt] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Pre-fill on open/initialData change
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setLocation(initialData.location || 'Viluppuram');
      setCategory(initialData.category || 'Commercial');
      setTransactionType(initialData.transactionType || 'Sale');
      setAddressSummary(initialData.addressSummary || '');
      setLandArea(initialData.landArea ? String(initialData.landArea) : '2400');
      setAreaUnit(initialData.areaUnit || 'sq.ft');
      setPrice(initialData.price ? String(initialData.price) : '');
      setPriceDisplay(initialData.priceDisplay || '');
      setRentLeaseTerms(initialData.rentLeaseTerms || '');
      setShortDescription(initialData.shortDescription || '');
      setDescription(initialData.description || '');
      setStatus(initialData.status || 'draft');
      setLifecycleStatus(initialData.lifecycleStatus || 'Available');

      // Populate images
      if (initialData.images && initialData.images.length > 0) {
        setImages(initialData.images);
      } else if (initialData.galleryImages && initialData.galleryImages.length > 0) {
        const generated: PropertyImageMetadata[] = initialData.galleryImages.map((url, idx) => ({
          id: `img-${idx}`,
          url,
          altText: `${initialData.title} view ${idx + 1}`,
          isMain: url === initialData.mainImage || idx === 0,
          order: idx,
          mimeType: 'image/jpeg',
          sizeBytes: 500000,
        }));
        setImages(generated);
      } else if (initialData.mainImage) {
        setImages([
          {
            id: 'img-main',
            url: initialData.mainImage,
            altText: initialData.title,
            isMain: true,
            order: 0,
            mimeType: 'image/jpeg',
            sizeBytes: 500000,
          },
        ]);
      } else {
        setImages([]);
      }
    } else {
      // Defaults for new property
      setTitle('');
      setLocation('Viluppuram');
      setCategory('Commercial');
      setTransactionType('Sale');
      setAddressSummary('');
      setLandArea('2400');
      setAreaUnit('sq.ft');
      setPrice('');
      setPriceDisplay('');
      setRentLeaseTerms('');
      setShortDescription('');
      setDescription('');
      setStatus('draft');
      setLifecycleStatus('Available');
      setImages([
        {
          id: `img-${Date.now()}`,
          url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
          altText: 'Primary property preview',
          isMain: true,
          order: 0,
          mimeType: 'image/jpeg',
          sizeBytes: 650000,
        },
      ]);
    }
    setErrorMessage(null);
    setUploadError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  // Add new image via managed upload endpoint
  const handleAddImage = async () => {
    if (!newImageUrl.trim()) {
      setUploadError('Please provide an image URL');
      return;
    }

    setUploadError(null);
    try {
      const res = await adminApi.uploadImage({
        fileName: 'listing-photo.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 750000,
        altText: newImageAlt.trim() || `${title || 'Property'} photograph`,
        url: newImageUrl.trim(),
      });

      if (!res.success || !res.data) {
        setUploadError(res.error || 'Failed to register image metadata.');
        return;
      }

      const newImageMeta: PropertyImageMetadata = {
        ...res.data,
        isMain: images.length === 0,
        order: images.length,
      };

      setImages([...images, newImageMeta]);
      setNewImageUrl('');
      setNewImageAlt('');
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Image registration error');
    }
  };

  // Reorder images
  const moveImage = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;

    const copy = [...images];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;

    // Recalculate orders
    const reordered = copy.map((img, idx) => ({ ...img, order: idx }));
    setImages(reordered);
  };

  // Set Main Image
  const setAsMainImage = (id: string) => {
    setImages(
      images.map((img) => ({
        ...img,
        isMain: img.id === id,
      }))
    );
  };

  // Remove image
  const removeImage = (id: string) => {
    const filtered = images.filter((img) => img.id !== id);
    // If the main image was removed and images remain, make first one main
    if (filtered.length > 0 && !filtered.some((img) => img.isMain)) {
      filtered[0].isMain = true;
    }
    setImages(filtered.map((img, idx) => ({ ...img, order: idx })));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Client-side validations
    if (!title.trim() || title.trim().length < 3) {
      setErrorMessage('Title must be at least 3 characters long.');
      return;
    }

    const parsedArea = parseFloat(landArea);
    if (isNaN(parsedArea) || parsedArea <= 0) {
      setErrorMessage('Land area must be a valid positive number.');
      return;
    }

    if (!shortDescription.trim() || shortDescription.trim().length < 10) {
      setErrorMessage('Short description must be at least 10 characters long.');
      return;
    }

    // Determine main image URL
    const mainImgObj = images.find((img) => img.isMain) || images[0];
    const mainImageUrl = mainImgObj
      ? mainImgObj.url
      : 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80';

    const payload: Partial<PropertyListing> = {
      title: title.trim(),
      location,
      category,
      transactionType,
      addressSummary: addressSummary.trim(),
      landArea: parsedArea,
      areaUnit,
      price: price ? parseFloat(price) : undefined,
      priceDisplay: priceDisplay.trim() || (price ? `₹${parseFloat(price).toLocaleString('en-IN')}` : undefined),
      rentLeaseTerms: rentLeaseTerms.trim() || undefined,
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      status,
      lifecycleStatus,
      mainImage: mainImageUrl,
      galleryImages: images.map((img) => img.url),
      images,
      state: 'Tamil Nadu',
      country: 'India',
    };

    setIsSubmitting(true);
    try {
      if (isEditing && initialData) {
        const res = await adminApi.updateProperty(initialData.id, payload);
        if (!res.success) {
          setErrorMessage(res.error || 'Failed to update property.');
          return;
        }
      } else {
        const res = await adminApi.createProperty(payload);
        if (!res.success) {
          setErrorMessage(res.error || 'Failed to create property.');
          return;
        }
      }

      onSaved();
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save property listing.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-surface-light">
          <div>
            <h2 id="modal-title" className="text-xl font-heading font-bold text-gray-900">
              {isEditing ? `Edit Property: ${initialData?.id}` : 'Add New Property Listing'}
            </h2>
            <p className="text-xs text-gray-600">
              Corporate estate asset registry &middot; Restricted strictly to Viluppuram, Panruti, and Cuddalore
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label="Close modal"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Body */}
        <div className="px-6 py-6 overflow-y-auto space-y-6 flex-1">
          {errorMessage && (
            <div role="alert" className="p-4 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
              {errorMessage}
            </div>
          )}

          <form id="property-form" onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="prop-title" className="block text-sm font-medium text-gray-700">
                Property Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="prop-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Industrial Warehouse Facility or Prime Residential Land"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:ring-primary focus:border-primary"
              />
            </div>

            {/* Jurisdiction Location - STRICT 3 APPROVED CITIES */}
            <div className="bg-primary-50/50 p-4 rounded-md border border-primary-100">
              <label htmlFor="prop-location" className="block text-sm font-medium text-primary-900 font-semibold">
                Service Jurisdiction (Tamil Nadu, India) <span className="text-red-500">*</span>
              </label>
              <p className="text-xs text-primary-700 mb-2">
                ZIMO Estate strictly serves ONLY Viluppuram, Panruti, and Cuddalore. Other territories are rejected by database constraints.
              </p>
              <select
                id="prop-location"
                value={location}
                onChange={(e) => setLocation(e.target.value as EstateLocation)}
                className="block w-full px-3 py-2 border border-primary-300 rounded-md shadow-sm text-sm bg-white focus:ring-primary focus:border-primary"
              >
                {ALLOWED_ESTATE_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}, Tamil Nadu
                  </option>
                ))}
              </select>
            </div>

            {/* Category & Transaction Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prop-category" className="block text-sm font-medium text-gray-700">
                  Property Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="prop-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PropertyCategory)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:ring-primary focus:border-primary"
                >
                  {PROPERTY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prop-transaction-type" className="block text-sm font-medium text-gray-700">
                  Transaction Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="prop-transaction-type"
                  value={transactionType}
                  onChange={(e) => setTransactionType(e.target.value as TransactionType)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:ring-primary focus:border-primary"
                >
                  {TRANSACTION_TYPES.map((tt) => (
                    <option key={tt} value={tt}>
                      {tt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Land Area and Unit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prop-land-area" className="block text-sm font-medium text-gray-700">
                  Land Area <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="any"
                  id="prop-land-area"
                  required
                  value={landArea}
                  onChange={(e) => setLandArea(e.target.value)}
                  placeholder="e.g. 2400"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="prop-area-unit" className="block text-sm font-medium text-gray-700">
                  Measurement Unit <span className="text-red-500">*</span>
                </label>
                <select
                  id="prop-area-unit"
                  value={areaUnit}
                  onChange={(e) =>
                    setAreaUnit(e.target.value as 'sq.ft' | 'acres' | 'ground' | 'cents')
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:ring-primary focus:border-primary"
                >
                  <option value="sq.ft">Square Feet (sq.ft)</option>
                  <option value="acres">Acres</option>
                  <option value="ground">Grounds (2,400 sq.ft)</option>
                  <option value="cents">Cents (435.6 sq.ft)</option>
                </select>
              </div>
            </div>

            {/* Price & Price Display */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prop-price" className="block text-sm font-medium text-gray-700">
                  Numeric Price (INR) <span className="text-gray-400 text-xs">(optional)</span>
                </label>
                <input
                  type="number"
                  id="prop-price"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 4500000"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="prop-price-display" className="block text-sm font-medium text-gray-700">
                  Display Price / Terms Label
                </label>
                <input
                  type="text"
                  id="prop-price-display"
                  value={priceDisplay}
                  onChange={(e) => setPriceDisplay(e.target.value)}
                  placeholder="e.g. ₹45,00,000 or Price on Request"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:ring-primary focus:border-primary"
                />
              </div>
            </div>

            {/* Rent/Lease Terms (if applicable) */}
            {(transactionType === 'Rent' || transactionType === 'Lease') && (
              <div>
                <label htmlFor="prop-lease-terms" className="block text-sm font-medium text-gray-700">
                  Rent / Lease Terms
                </label>
                <input
                  type="text"
                  id="prop-lease-terms"
                  value={rentLeaseTerms}
                  onChange={(e) => setRentLeaseTerms(e.target.value)}
                  placeholder="e.g. ₹35,000 / month &middot; 3-year commercial lease"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:ring-primary focus:border-primary"
                />
              </div>
            )}

            {/* Address Summary */}
            <div>
              <label htmlFor="prop-address" className="block text-sm font-medium text-gray-700">
                Specific Area / Locality
              </label>
              <input
                type="text"
                id="prop-address"
                value={addressSummary}
                onChange={(e) => setAddressSummary(e.target.value)}
                placeholder="e.g. SIPCOT Industrial Complex, Cuddalore"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:ring-primary focus:border-primary"
              />
            </div>

            {/* Short Description */}
            <div>
              <label htmlFor="prop-short-desc" className="block text-sm font-medium text-gray-700">
                Short Description (Listing card excerpt) <span className="text-red-500">*</span>
              </label>
              <textarea
                id="prop-short-desc"
                rows={2}
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Brief summary of parcel boundaries, road frontage, or commercial suitability (10-300 characters)"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:ring-primary focus:border-primary"
              />
            </div>

            {/* Full Description */}
            <div>
              <label htmlFor="prop-desc" className="block text-sm font-medium text-gray-700">
                Comprehensive Property Details <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <textarea
                id="prop-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Comprehensive technical details, access roads, zoning verification, power/water connectivity..."
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:ring-primary focus:border-primary"
              />
            </div>

            {/* Status & Lifecycle Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prop-status" className="block text-sm font-medium text-gray-700">
                  Publishing Status <span className="text-red-500">*</span>
                </label>
                <select
                  id="prop-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PropertyPublishStatus)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:ring-primary focus:border-primary"
                >
                  {PROPERTY_PUBLISH_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st === 'published' ? 'Published (Live)' : st === 'draft' ? 'Draft (Internal)' : 'Archived (Soft Deleted)'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prop-lifecycle" className="block text-sm font-medium text-gray-700">
                  Lifecycle Status <span className="text-red-500">*</span>
                </label>
                <select
                  id="prop-lifecycle"
                  value={lifecycleStatus}
                  onChange={(e) => setLifecycleStatus(e.target.value as PropertyLifecycleStatus)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:ring-primary focus:border-primary"
                >
                  {PROPERTY_LIFECYCLE_STATUSES.map((ls) => (
                    <option key={ls} value={ls}>
                      {ls}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* MULTI-PHOTO UPLOAD & REORDERING SECTION */}
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Listing Photographs &amp; Media</h3>
                  <p className="text-xs text-gray-500">
                    Upload multiple images, reorder them, and specify which photo acts as the primary card image.
                  </p>
                </div>
                <span className="text-xs font-semibold px-2 py-1 bg-gray-200 text-gray-700 rounded">
                  {images.length} {images.length === 1 ? 'Photo' : 'Photos'}
                </span>
              </div>

              {/* Add Photo Input */}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/... or managed URL"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="flex-1 px-3 py-1.5 border border-gray-300 rounded-md text-xs shadow-sm focus:ring-primary focus:border-primary"
                />
                <input
                  type="text"
                  placeholder="Alt caption"
                  value={newImageAlt}
                  onChange={(e) => setNewImageAlt(e.target.value)}
                  className="w-full sm:w-48 px-3 py-1.5 border border-gray-300 rounded-md text-xs shadow-sm focus:ring-primary focus:border-primary"
                />
                <Button type="button" variant="secondary" size="sm" onClick={handleAddImage}>
                  Add Photo
                </Button>
              </div>

              {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}

              {/* Photos List with Reordering & Main Selection */}
              {images.length === 0 ? (
                <p className="text-xs text-gray-400 italic">No photographs attached yet. Add at least one photo.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {images.map((img, index) => (
                    <div
                      key={img.id}
                      className={`flex items-center gap-3 p-2 bg-white rounded-md border text-xs shadow-2xs ${
                        img.isMain ? 'border-primary ring-1 ring-primary' : 'border-gray-200'
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.altText}
                        className="w-16 h-12 object-cover rounded bg-gray-100 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1">
                          {img.isMain && (
                            <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                              MAIN
                            </span>
                          )}
                          <span className="text-[10px] text-gray-400">#{index + 1}</span>
                        </div>
                        <p className="text-gray-700 truncate font-medium mt-0.5">{img.altText}</p>
                      </div>
                      <div className="flex flex-col gap-1 items-end">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => moveImage(index, 'up')}
                            className="p-1 text-gray-500 hover:text-gray-900 disabled:opacity-30 rounded"
                            title="Move photo up"
                            aria-label={`Move image ${index + 1} up`}
                          >
                            ▲
                          </button>
                          <button
                            type="button"
                            disabled={index === images.length - 1}
                            onClick={() => moveImage(index, 'down')}
                            className="p-1 text-gray-500 hover:text-gray-900 disabled:opacity-30 rounded"
                            title="Move photo down"
                            aria-label={`Move image ${index + 1} down`}
                          >
                            ▼
                          </button>
                        </div>
                        <div className="flex items-center gap-1">
                          {!img.isMain && (
                            <button
                              type="button"
                              onClick={() => setAsMainImage(img.id)}
                              className="text-[10px] text-primary hover:underline"
                            >
                              Set Main
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removeImage(img.id)}
                            className="text-[10px] text-red-500 hover:underline ml-1"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="property-form"
            variant="primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving Property...' : isEditing ? 'Save Changes' : 'Create Property'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PropertyFormModal;
