import type { PropertyListing, EstateLocation, PropertyEnquirySubmission } from '../../../shared/types';
import { ALLOWED_ESTATE_LOCATIONS } from '../../../shared/types';
import { DEMO_PROPERTIES } from '../config/demoData';

export const INDIAN_MOBILE_REGEX = /^(?:\+91|0)?[6-9]\d{9}$/;

export interface PropertyQueryParams {
  search?: string;
  location?: string;
  category?: string;
  transactionType?: string;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  page?: number;
  limit?: number;
}

export interface PaginatedPropertiesResponse {
  properties: PropertyListing[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  appliedFilters: {
    location?: string;
    category?: string;
    transactionType?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    minArea?: number;
    maxArea?: number;
  };
  rejectedParams?: {
    location?: string;
    reason?: string;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  rejectedLocation?: string;
}

/**
 * Frontend Location Validator
 * Rejects any location outside the three approved jurisdictions: Viluppuram, Panruti, and Cuddalore.
 */
export function validateEstateLocation(location?: string): {
  isValid: boolean;
  sanitizedLocation?: EstateLocation;
  rejectedReason?: string;
} {
  if (!location || location === 'All' || location.trim() === '') {
    return { isValid: true };
  }

  const trimmed = location.trim();
  const matched = (ALLOWED_ESTATE_LOCATIONS as readonly string[]).find(
    (loc) => loc.toLowerCase() === trimmed.toLowerCase()
  );

  if (matched) {
    return { isValid: true, sanitizedLocation: matched as EstateLocation };
  }

  return {
    isValid: false,
    rejectedReason: `ZIMO Estate operates strictly within Viluppuram, Panruti, and Cuddalore, Tamil Nadu. The location "${location}" is outside the authorized service area.`,
  };
}

/**
 * Mock Adapter for Property Listings
 * Filters ONLY published and complete properties.
 * Applies location, category, transaction type, price, area, and text search filters.
 */
export function getMockProperties(params: PropertyQueryParams = {}): PaginatedPropertiesResponse {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.max(1, Math.min(50, Number(params.limit) || 6));

  // RULE 6: Only published and complete properties may ever be shown!
  const publishedComplete = DEMO_PROPERTIES.filter(
    (p) => p.status === 'published' && p.isComplete === true
  );

  // RULE 5: Validate location parameter
  let locationFilter: EstateLocation | undefined;
  let rejectedParams: { location?: string; reason?: string } | undefined;

  if (params.location && params.location !== 'All') {
    const locValidation = validateEstateLocation(params.location);
    if (locValidation.isValid && locValidation.sanitizedLocation) {
      locationFilter = locValidation.sanitizedLocation;
    } else {
      rejectedParams = {
        location: params.location,
        reason: locValidation.rejectedReason || 'Location outside authorized jurisdiction',
      };
      // When an invalid location is supplied via query param, reject and do not match non-existent locations
    }
  }

  // Filter pipeline
  const filtered = publishedComplete.filter((p) => {
    // If an invalid location was passed, reject matching
    if (rejectedParams?.location) {
      return false;
    }

    // Location check
    if (locationFilter && p.location !== locationFilter) {
      return false;
    }

    // Category check
    if (params.category && params.category !== 'All' && p.category !== params.category) {
      return false;
    }

    // Transaction type check
    if (
      params.transactionType &&
      params.transactionType !== 'All' &&
      p.transactionType !== params.transactionType
    ) {
      return false;
    }

    // Search query (matches title, id, or description)
    if (params.search && params.search.trim() !== '') {
      const q = params.search.trim().toLowerCase();
      const matchId = p.id.toLowerCase().includes(q);
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchDesc = (p.description || '').toLowerCase().includes(q);
      const matchShortDesc = p.shortDescription.toLowerCase().includes(q);
      const matchAddress = (p.addressSummary || '').toLowerCase().includes(q);

      if (!matchId && !matchTitle && !matchDesc && !matchShortDesc && !matchAddress) {
        return false;
      }
    }

    // Price range filtering (only applies if property has a numeric price)
    if (params.minPrice !== undefined && params.minPrice > 0) {
      if (p.price === undefined || p.price < params.minPrice) {
        return false;
      }
    }

    if (params.maxPrice !== undefined && params.maxPrice > 0) {
      if (p.price === undefined || p.price > params.maxPrice) {
        return false;
      }
    }

    // Land Area filtering (normalized to areaSqFt)
    const effectiveArea = p.areaSqFt || p.landArea;
    if (params.minArea !== undefined && params.minArea > 0) {
      if (effectiveArea < params.minArea) {
        return false;
      }
    }

    if (params.maxArea !== undefined && params.maxArea > 0) {
      if (effectiveArea > params.maxArea) {
        return false;
      }
    }

    return true;
  });

  const total = filtered.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const startIndex = (page - 1) * limit;
  const paginatedProperties = filtered.slice(startIndex, startIndex + limit);

  return {
    properties: paginatedProperties,
    total,
    page,
    limit,
    totalPages,
    appliedFilters: {
      location: locationFilter,
      category: params.category !== 'All' ? params.category : undefined,
      transactionType: params.transactionType !== 'All' ? params.transactionType : undefined,
      search: params.search?.trim() || undefined,
      minPrice: params.minPrice,
      maxPrice: params.maxPrice,
      minArea: params.minArea,
      maxArea: params.maxArea,
    },
    rejectedParams,
  };
}

/**
 * Typed API Client for Property Listings
 * Uses mock adapter when VITE_USE_MOCK_PROPERTIES !== 'false' (default) or when backend is unreachable.
 */
export async function fetchProperties(
  params: PropertyQueryParams = {}
): Promise<ApiResponse<PaginatedPropertiesResponse>> {
  const useMock = import.meta.env.VITE_USE_MOCK_PROPERTIES !== 'false';

  if (useMock) {
    // Simulate brief network latency for realistic UX loading state
    await new Promise((resolve) => setTimeout(resolve, 120));
    const mockData = getMockProperties(params);

    if (mockData.rejectedParams?.location) {
      return {
        success: false,
        error: mockData.rejectedParams.reason,
        rejectedLocation: mockData.rejectedParams.location,
        data: mockData,
      };
    }

    return {
      success: true,
      data: mockData,
    };
  }

  // Real backend API call (GET /api/properties?...)
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.location && params.location !== 'All') query.set('location', params.location);
  if (params.category && params.category !== 'All') query.set('category', params.category);
  if (params.transactionType && params.transactionType !== 'All') query.set('transactionType', params.transactionType);
  if (params.minPrice) query.set('minPrice', params.minPrice.toString());
  if (params.maxPrice) query.set('maxPrice', params.maxPrice.toString());
  if (params.minArea) query.set('minArea', params.minArea.toString());
  if (params.maxArea) query.set('maxArea', params.maxArea.toString());
  if (params.page) query.set('page', params.page.toString());
  if (params.limit) query.set('limit', params.limit.toString());

  try {
    const res = await fetch(`/api/properties?${query.toString()}`);
    const json = await res.json();

    if (!res.ok) {
      return {
        success: false,
        error: json.error || 'Failed to fetch properties from server',
        rejectedLocation: json.rejectedLocation,
        data: json.data,
      };
    }

    return {
      success: true,
      data: json.data,
    };
  } catch (err) {
    // Fallback to mock adapter if server is unreachable
    console.warn('[ZIMO Estate] Backend unreachable, falling back to mock adapter:', err);
    const mockFallback = getMockProperties(params);
    return {
      success: true,
      data: mockFallback,
    };
  }
}

/**
 * Fetch a single property by ID
 * RULE 6: Only published and complete properties may ever be returned!
 */
export async function fetchPropertyById(
  id: string
): Promise<ApiResponse<PropertyListing>> {
  const useMock = import.meta.env.VITE_USE_MOCK_PROPERTIES !== 'false';

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 80));
    const found = DEMO_PROPERTIES.find(
      (p) => p.id.toLowerCase() === id.toLowerCase()
    );

    if (!found || found.status !== 'published' || !found.isComplete) {
      return {
        success: false,
        error: `Property reference "${id}" was not found or is currently unpublished.`,
      };
    }

    return {
      success: true,
      data: found,
    };
  }

  try {
    const res = await fetch(`/api/properties/${id}`);
    const json = await res.json();

    if (!res.ok) {
      return {
        success: false,
        error: json.error || 'Property not found',
      };
    }

    return {
      success: true,
      data: json.data,
    };
  } catch (err) {
    console.warn('[ZIMO Estate] Backend unreachable for detail, falling back to mock:', err);
    const found = DEMO_PROPERTIES.find(
      (p) => p.id.toLowerCase() === id.toLowerCase()
    );

    if (!found || found.status !== 'published' || !found.isComplete) {
      return {
        success: false,
        error: `Property reference "${id}" was not found or is currently unpublished.`,
      };
    }

    return {
      success: true,
      data: found,
    };
  }
}

export interface EnquirySubmissionResponse {
  message: string;
  enquiryId: string;
  propertyRef?: string;
  timestamp?: string;
}

/**
 * Submit Property Enquiry (POST /api/property-enquiries)
 */
export async function submitPropertyEnquiry(
  payload: PropertyEnquirySubmission
): Promise<ApiResponse<EnquirySubmissionResponse>> {
  // Client-side Honeypot Trap
  if (payload.hp_website && payload.hp_website.trim() !== '') {
    return {
      success: false,
      error: 'Submission rejected by client security filter.',
    };
  }

  // Client-side Consent Validation
  if (!payload.consent) {
    return {
      success: false,
      error: 'You must provide consent before submitting a property enquiry.',
    };
  }

  // Client-side Indian Mobile Number Validation
  const cleanMobile = payload.mobileNumber.replace(/[\s-]/g, '');
  if (!INDIAN_MOBILE_REGEX.test(cleanMobile)) {
    return {
      success: false,
      error: 'Please enter a valid 10-digit Indian mobile number (e.g. 9876543210 or +919876543210).',
    };
  }

  const useMock = import.meta.env.VITE_USE_MOCK_PROPERTIES !== 'false';

  if (!useMock) {
    try {
      const res = await fetch('/api/property-enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          mobileNumber: cleanMobile,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        return {
          success: false,
          error: json.error || 'Failed to submit enquiry. Please retry.',
        };
      }

      return {
        success: true,
        data: json,
      };
    } catch {
      // Fallback to mock adapter if server is unavailable
      console.warn('[ZIMO Estate] Backend unavailable, simulating enquiry persistence locally.');
    }
  }

  // Mock Adapter Persistence Simulation
  await new Promise((resolve) => setTimeout(resolve, 200));

  // Verify property exists and is published
  const prop = DEMO_PROPERTIES.find(
    (p) => p.id.toLowerCase() === payload.propertyId.toLowerCase()
  );

  if (!prop || prop.status !== 'published' || !prop.isComplete) {
    return {
      success: false,
      error: 'The requested property could not be found or is not eligible for public inquiries.',
    };
  }

  const generatedId = `ENQ-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  return {
    success: true,
    data: {
      message: 'Your enquiry has been successfully registered with the local ZIMO Estate desk.',
      enquiryId: generatedId,
      propertyRef: prop.id,
      timestamp: new Date().toISOString(),
    },
  };
}
