import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import type { LandPlot, LandLayoutName, LandAvailabilityStatus, EstateLocation } from '../../../../shared/types';
import { LAND_LAYOUT_NAMES, LAND_AVAILABILITY_STATUSES } from '../../../../shared/types';
import { landApi } from '../../api/land';
import { Button } from '../../components/common/Button';

export interface LandPlotFormModalProps {
  plot: LandPlot | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (savedPlot: LandPlot, isEdit: boolean) => void;
}

export const LandPlotFormModal: React.FC<LandPlotFormModalProps> = ({
  plot,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const isEdit = Boolean(plot);

  // Form Fields
  const [layoutName, setLayoutName] = useState<LandLayoutName>('Senthoor Garden');
  const [plotNumber, setPlotNumber] = useState<string>('');
  const [propertyType, setPropertyType] = useState<string>('Residential Land');
  const [totalAreaSqFt, setTotalAreaSqFt] = useState<string>('');
  const [plotLength, setPlotLength] = useState<string>('');
  const [plotWidth, setPlotWidth] = useState<string>('');
  const [facingDirection, setFacingDirection] = useState<string>('North');
  const [roadAccess, setRoadAccess] = useState<string>('30 ft Tar Road');
  const [surveyNumber, setSurveyNumber] = useState<string>('');
  const [fullAddress, setFullAddress] = useState<string>('');
  const [village, setVillage] = useState<string>('');
  const [town, setTown] = useState<string>('Tindivanam');
  const [taluk, setTaluk] = useState<string>('Tindivanam');
  const [district, setDistrict] = useState<string>('Villupuram');
  const [state, setState] = useState<string>('Tamil Nadu');
  const [country, setCountry] = useState<string>('India');
  const [pinCode, setPinCode] = useState<string>('');
  const [googleMapsCoordinates, setGoogleMapsCoordinates] = useState<string>('');
  const [googleMapsSearchRef, setGoogleMapsSearchRef] = useState<string>('');
  const [locationVerified, setLocationVerified] = useState<boolean>(false);
  const [nearbyLandmarks, setNearbyLandmarks] = useState<string>('');
  const [propertyDescription, setPropertyDescription] = useState<string>('');
  const [price, setPrice] = useState<string>('');
  const [pricePerSqFt, setPricePerSqFt] = useState<string>('');
  const [pricingType, setPricingType] = useState<'fixed' | 'negotiable' | 'on_request'>('on_request');
  const [priceVisible, setPriceVisible] = useState<boolean>(false);
  const [propertyImages, setPropertyImages] = useState<string>('/images/estate/land-sample-1.jpg');
  const [layoutMap, setLayoutMap] = useState<string>('/images/estate/layouts/senthoor-garden-map.jpg');
  const [availabilityStatus, setAvailabilityStatus] = useState<LandAvailabilityStatus>('Pending Verification');
  const [dataVerificationStatus, setDataVerificationStatus] = useState<'Pending Verification' | 'Verified' | 'Unverified'>('Pending Verification');
  const [approvalStatus, setApprovalStatus] = useState<'Pending' | 'Approved' | 'Rejected'>('Pending');
  const [penMarkingDetected, setPenMarkingDetected] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFormError(null);
      if (plot) {
        setLayoutName(plot.layoutName);
        setPlotNumber(String(plot.plotNumber));
        setPropertyType(plot.propertyType || 'Residential Land');
        setTotalAreaSqFt(String(plot.totalAreaSqFt));
        setPlotLength(plot.plotLength ? String(plot.plotLength) : '');
        setPlotWidth(plot.plotWidth ? String(plot.plotWidth) : '');
        setFacingDirection(plot.facingDirection || '');
        setRoadAccess(plot.roadAccess || '');
        setSurveyNumber(plot.surveyNumber || '');
        setFullAddress(plot.fullAddress || '');
        setVillage(plot.village || '');
        setTown(plot.town || 'Tindivanam');
        setTaluk(plot.taluk || '');
        setDistrict(plot.district || 'Villupuram');
        setState(plot.state || 'Tamil Nadu');
        setCountry(plot.country || 'India');
        setPinCode(plot.pinCode || '');
        setGoogleMapsCoordinates(
          plot.coordinates ? `${plot.coordinates.lat}, ${plot.coordinates.lng}` : (plot.googleMapsCoordinates || '')
        );
        setGoogleMapsSearchRef(plot.googleMapsSearchRef || '');
        setLocationVerified(plot.locationVerified || false);
        setNearbyLandmarks(
          Array.isArray(plot.nearbyLandmarks)
            ? plot.nearbyLandmarks.join(', ')
            : ((plot.nearbyLandmarks as any) || '')
        );
        setPropertyDescription(plot.propertyDescription || '');
        setPrice(plot.price ? String(plot.price) : '');
        setPricePerSqFt(plot.pricePerSqFt ? String(plot.pricePerSqFt) : '');
        setPricingType(plot.pricingType || (plot.price ? 'fixed' : 'on_request'));
        setPriceVisible(plot.priceVisible ?? false);
        setPropertyImages(plot.propertyImages?.join(', ') || '/images/estate/land-sample-1.jpg');
        setLayoutMap(plot.layoutMap || '');
        setAvailabilityStatus(plot.availabilityStatus);
        setDataVerificationStatus(plot.dataVerificationStatus || 'Pending Verification');
        setApprovalStatus(plot.approvalStatus || 'Pending');
        setPenMarkingDetected(plot.penMarkingDetected || false);
      } else {
        // Defaults for new plot
        setLayoutName('Senthoor Garden');
        setPlotNumber('');
        setPropertyType('Residential Land');
        setTotalAreaSqFt('');
        setPlotLength('');
        setPlotWidth('');
        setFacingDirection('North');
        setRoadAccess('30 ft Tar Road');
        setSurveyNumber('63/2A2, 63/2B2A');
        setFullAddress('Mayilam, Tindivanam Taluk, Villupuram District, Tamil Nadu');
        setVillage('Mayilam');
        setTown('Tindivanam');
        setTaluk('Tindivanam');
        setDistrict('Villupuram');
        setState('Tamil Nadu');
        setCountry('India');
        setPinCode('604304');
        setGoogleMapsCoordinates('');
        setGoogleMapsSearchRef('Mayilam, Tindivanam Taluk, Villupuram District, Tamil Nadu, India');
        setLocationVerified(false);
        setNearbyLandmarks('Near Mayilam Murugan Temple & National Highway');
        setPropertyDescription('Approved residential layout plot in Senthoor Garden with clean title and clear boundary demarcation.');
        setPrice('');
        setPricePerSqFt('');
        setPricingType('on_request');
        setPriceVisible(false);
        setPropertyImages('/images/estate/land-sample-1.jpg');
        setLayoutMap('/images/estate/layouts/senthoor-garden-map.jpg');
        setAvailabilityStatus('Pending Verification');
        setDataVerificationStatus('Pending Verification');
        setApprovalStatus('Pending');
        setPenMarkingDetected(false);
      }
    }
  }, [isOpen, plot]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedPlotNumber = parseInt(plotNumber, 10);
    if (isNaN(parsedPlotNumber) || parsedPlotNumber <= 0) {
      setFormError('Please enter a valid positive plot number.');
      return;
    }

    const parsedArea = parseFloat(totalAreaSqFt);
    if (isNaN(parsedArea) || parsedArea <= 0) {
      setFormError('Please enter a valid total area in square feet.');
      return;
    }

    const imageList = propertyImages
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (imageList.length === 0) {
      imageList.push('/images/estate/land-sample-1.jpg');
    }

    let parsedCoordinates: { lat: number; lng: number } | undefined;
    if (googleMapsCoordinates && googleMapsCoordinates.includes(',')) {
      const parts = googleMapsCoordinates.split(',');
      const lat = parseFloat(parts[0]);
      const lng = parseFloat(parts[1]);
      if (!isNaN(lat) && !isNaN(lng)) {
        parsedCoordinates = { lat, lng };
      }
    }

    const payload: Partial<LandPlot> = {
      layoutName,
      plotNumber: String(parsedPlotNumber),
      propertyType: propertyType || 'Residential Land',
      totalAreaSqFt: parsedArea,
      plotLength: plotLength ? `${plotLength} ft` : undefined,
      plotWidth: plotWidth ? `${plotWidth} ft` : undefined,
      facingDirection: facingDirection || undefined,
      roadAccess: roadAccess || undefined,
      surveyNumber: surveyNumber || undefined,
      fullAddress: fullAddress || `${layoutName} Plot #${parsedPlotNumber}`,
      village: village || undefined,
      town: town || 'Tindivanam',
      taluk: taluk || undefined,
      district: (district === 'Panruti' || district === 'Cuddalore' ? district : 'Viluppuram') as EstateLocation,
      state: 'Tamil Nadu' as const,
      country: (country || 'India') as 'India',
      pinCode: pinCode || undefined,
      googleMapsCoordinates: googleMapsCoordinates || undefined,
      googleMapsSearchRef: googleMapsSearchRef || undefined,
      coordinates: parsedCoordinates,
      locationVerified,
      nearbyLandmarks: nearbyLandmarks ? nearbyLandmarks.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
      propertyDescription: propertyDescription || `${layoutName} Plot #${parsedPlotNumber}`,
      price: price ? parseFloat(price) : undefined,
      pricePerSqFt: pricePerSqFt ? parseFloat(pricePerSqFt) : undefined,
      pricingType,
      priceVisible,
      priceDisplay: priceVisible && price ? `₹${parseFloat(price).toLocaleString('en-IN')}` : 'Contact for Price',
      propertyImages: imageList,
      layoutMap: layoutMap || undefined,
      availabilityStatus,
      dataVerificationStatus,
      approvalStatus,
      penMarkingDetected,
    };

    setIsSubmitting(true);
    try {
      if (isEdit && plot) {
        const res = await landApi.updatePlot(plot.id, payload);
        if (res.success && res.data) {
          onSuccess(res.data, true);
          onClose();
        } else {
          setFormError(res.error || 'Failed to update plot.');
        }
      } else {
        const res = await landApi.createPlot(payload);
        if (res.success && res.data) {
          onSuccess(res.data, false);
          onClose();
        } else {
          setFormError(res.error || 'Failed to create plot.');
        }
      }
    } catch (err: any) {
      setFormError(err?.message || 'Network error while saving plot.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="land-form-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 id="land-form-modal-title" className="text-lg font-bold text-slate-900">
              {isEdit ? `Edit Plot #${plot?.plotNumber} (${plot?.layoutName})` : 'Add New Residential Land Plot'}
            </h2>
            <p className="text-xs text-slate-500">
              Only plots with status &quot;Available&quot; are visible to public visitors.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {formError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{formError}</span>
            </div>
          )}

          {/* Section 1: Layout & Identification */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-violet border-b border-slate-100 pb-1">
              1. Layout &amp; Identity
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Layout Name <span className="text-red-500">*</span>
                </label>
                <select
                  value={layoutName}
                  onChange={(e) => {
                    const lName = e.target.value as LandLayoutName;
                    setLayoutName(lName);
                    if (lName === 'Senthoor Garden') {
                      setSurveyNumber('63/2A2, 63/2B2A');
                      setVillage('Mayilam');
                      setTown('Tindivanam');
                      setTaluk('Tindivanam');
                      setDistrict('Villupuram');
                      setPinCode('604304');
                      setGoogleMapsSearchRef('Mayilam, Tindivanam Taluk, Villupuram District, Tamil Nadu, India');
                      setFullAddress('Mayilam, Tindivanam Taluk, Villupuram District, Tamil Nadu');
                      setNearbyLandmarks('Near Mayilam Murugan Temple & National Highway');
                      setLayoutMap('/images/estate/layouts/senthoor-garden-map.jpg');
                    } else if (lName === 'Sri Vijayashakthi Nagar') {
                      setSurveyNumber('');
                      setVillage('Avarakuppam');
                      setTown('Tindivanam');
                      setTaluk('Tindivanam');
                      setDistrict('Villupuram');
                      setPinCode('604001');
                      setGoogleMapsSearchRef('Avarakuppam, Tindivanam, Villupuram District, Tamil Nadu, India');
                      setFullAddress('Avarakuppam, Tindivanam, Villupuram District, Tamil Nadu, India');
                      setNearbyLandmarks('Near Tindivanam GST Road & Avarakuppam Corridor');
                      setLayoutMap('/images/estate/layouts/sri-vijayashakthi-nagar-map.jpg');
                    } else if (lName === 'Om Sakthi Nagar') {
                      setSurveyNumber('');
                      setVillage('Tindivanam');
                      setTown('Tindivanam');
                      setTaluk('Tindivanam');
                      setDistrict('Villupuram');
                      setPinCode('');
                      setGoogleMapsSearchRef('Tindivanam to Kootteripattu Road, Villupuram District, Tamil Nadu, India');
                      setFullAddress('Tindivanam to Kootteripattu Road Corridor, Villupuram District, Tamil Nadu');
                      setNearbyLandmarks('Tindivanam to Kootteripattu Road, Near KKD Institution, CBSE NEET Academy, Temple');
                      setLayoutMap('/images/estate/layouts/om-sakthi-nagar-map.jpg');
                    }
                  }}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 font-semibold"
                >
                  {LAND_LAYOUT_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Plot Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={plotNumber}
                  onChange={(e) => setPlotNumber(e.target.value)}
                  placeholder="e.g. 5"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Availability Status <span className="text-red-500">*</span>
                </label>
                <select
                  value={availabilityStatus}
                  onChange={(e) => setAvailabilityStatus(e.target.value as LandAvailabilityStatus)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border font-bold ${
                    availabilityStatus === 'Available'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : availabilityStatus === 'Sold'
                      ? 'border-red-300 bg-red-50 text-red-800'
                      : availabilityStatus === 'Pending Verification'
                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                      : 'border-slate-300 bg-slate-50 text-slate-800'
                  }`}
                >
                  {LAND_AVAILABILITY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Measurements & Facing */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-violet border-b border-slate-100 pb-1">
              2. Measurements &amp; Physical Attributes
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Total Area (sq.ft) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  step="0.01"
                  value={totalAreaSqFt}
                  onChange={(e) => setTotalAreaSqFt(e.target.value)}
                  placeholder="e.g. 1200"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Length (ft)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={plotLength}
                  onChange={(e) => setPlotLength(e.target.value)}
                  placeholder="e.g. 40"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Width (ft)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={plotWidth}
                  onChange={(e) => setPlotWidth(e.target.value)}
                  placeholder="e.g. 30"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Facing Direction
                </label>
                <select
                  value={facingDirection}
                  onChange={(e) => setFacingDirection(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                >
                  <option value="North">North</option>
                  <option value="South">South</option>
                  <option value="East">East</option>
                  <option value="West">West</option>
                  <option value="North-East">North-East</option>
                  <option value="North-West">North-West</option>
                  <option value="South-East">South-East</option>
                  <option value="South-West">South-West</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Road Access
                </label>
                <input
                  type="text"
                  value={roadAccess}
                  onChange={(e) => setRoadAccess(e.target.value)}
                  placeholder="e.g. 30 ft Blacktop Tar Road"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Survey Number
                </label>
                <input
                  type="text"
                  value={surveyNumber}
                  onChange={(e) => setSurveyNumber(e.target.value)}
                  placeholder="e.g. 63/2A2, 63/2B2A"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Location Details */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-violet border-b border-slate-100 pb-1">
              3. Location &amp; Coordinates
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Village / Locality
                </label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder="e.g. Mayilam"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Taluk
                </label>
                <input
                  type="text"
                  value={taluk}
                  onChange={(e) => setTaluk(e.target.value)}
                  placeholder="e.g. Tindivanam"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  District
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g. Villupuram"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  State
                </label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  PIN Code
                </label>
                <input
                  type="text"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="e.g. 604304"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Google Maps Coordinates (Verified Only)
                </label>
                <input
                  type="text"
                  value={googleMapsCoordinates}
                  onChange={(e) => setGoogleMapsCoordinates(e.target.value)}
                  placeholder="e.g. 12.1284, 79.6221"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Address
              </label>
              <input
                type="text"
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="Complete address line"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nearby Landmarks
              </label>
              <input
                type="text"
                value={nearbyLandmarks}
                onChange={(e) => setNearbyLandmarks(e.target.value)}
                placeholder="e.g. 1.5 km from NH45, Opposite Primary Health Centre"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>
          </div>

          {/* Section 4: Valuation, Media & Description */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-violet border-b border-slate-100 pb-1">
              4. Price, Images &amp; Description
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Total Plot Price in INR (₹)
                </label>
                <input
                  type="number"
                  step="1000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 1200000 (Blank for Contact for Price)"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Price Per Sq.Ft (₹)
                </label>
                <input
                  type="number"
                  step="10"
                  value={pricePerSqFt}
                  onChange={(e) => setPricePerSqFt(e.target.value)}
                  placeholder="e.g. 1000"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pricing Type
                </label>
                <select
                  value={pricingType}
                  onChange={(e) => setPricingType(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 font-medium"
                >
                  <option value="on_request">Contact for Price (Default / On Request)</option>
                  <option value="fixed">Fixed Price</option>
                  <option value="negotiable">Negotiable</option>
                </select>
              </div>

              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={priceVisible}
                    onChange={(e) => setPriceVisible(e.target.checked)}
                    className="w-4 h-4 rounded text-brand-violet focus:ring-brand-violet"
                  />
                  <span>Show Exact Price Publicly on Website</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Layout Map Image URL
                </label>
                <input
                  type="text"
                  value={layoutMap}
                  onChange={(e) => setLayoutMap(e.target.value)}
                  placeholder="/images/estate/layouts/senthoor-garden-map.jpg"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Google Maps Search Reference
                </label>
                <input
                  type="text"
                  value={googleMapsSearchRef}
                  onChange={(e) => setGoogleMapsSearchRef(e.target.value)}
                  placeholder="e.g. Avarakuppam, Tindivanam, Villupuram District, Tamil Nadu, India"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Property Photographs (comma-separated URLs)
              </label>
              <input
                type="text"
                value={propertyImages}
                onChange={(e) => setPropertyImages(e.target.value)}
                placeholder="/images/estate/plot1.jpg, /images/estate/plot1-alt.jpg"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Property Description
              </label>
              <textarea
                rows={2}
                value={propertyDescription}
                onChange={(e) => setPropertyDescription(e.target.value)}
                placeholder="Comprehensive description of the plot..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 resize-none"
              />
            </div>
          </div>

          {/* Section 5: Admin Verification & Governance */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-violet border-b border-slate-100 pb-1">
              5. Admin Verification &amp; Approval Governance
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Data Verification Status
                </label>
                <select
                  value={dataVerificationStatus}
                  onChange={(e) => setDataVerificationStatus(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 font-semibold"
                >
                  <option value="Pending Verification">Pending Verification</option>
                  <option value="Verified">Verified</option>
                  <option value="Unverified">Unverified</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Public Approval Status
                </label>
                <select
                  value={approvalStatus}
                  onChange={(e) => setApprovalStatus(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 font-semibold"
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved (Eligible for Public Listing)</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={penMarkingDetected}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setPenMarkingDetected(checked);
                    if (checked) {
                      setAvailabilityStatus('Sold');
                    }
                  }}
                  className="w-4 h-4 rounded text-red-600 focus:ring-red-500"
                />
                <span className="text-red-700 font-bold">
                  Hand-Drawn Pen Circle / Oval Detected on Blueprint Map (Marks plot as SOLD)
                </span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={locationVerified}
                  onChange={(e) => setLocationVerified(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-violet focus:ring-brand-violet"
                />
                <span className="text-slate-700 font-semibold">
                  Admin Confirmed Exact Google Maps Location (Renders pinpoint pin on public map)
                </span>
              </label>
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>{isSubmitting ? 'Saving Plot...' : isEdit ? 'Update Plot' : 'Create Plot'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LandPlotFormModal;
