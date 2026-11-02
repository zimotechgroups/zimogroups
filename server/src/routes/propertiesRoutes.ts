import { Request, Response, NextFunction } from 'express';
import { ALLOWED_ESTATE_LOCATIONS } from '../validators/estateValidators.js';
import { PropertyEnquirySubmissionSchema } from '../validators/propertyEnquiryValidator.js';
import { enquiryStore } from '../data/enquiryStore.js';
import { notificationService } from '../services/notificationService.js';

// Server-side demo properties with gallery photos
export const SERVER_DEMO_PROPERTIES = [
  {
    id: 'DEMO-PROP-001',
    title: '[DEMO] Prime Commercial Land on Trichy Main Road',
    category: 'Commercial',
    transactionType: 'Sale',
    location: 'Viluppuram',
    addressSummary: 'Trichy Main Road Corridor, Viluppuram',
    state: 'Tamil Nadu',
    country: 'India',
    landArea: 2400,
    areaUnit: 'sq.ft',
    areaSqFt: 2400,
    price: 4500000,
    priceDisplay: '₹45,00,000 [DEMO]',
    mainImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: '[DEMO] High-visibility commercial frontage plot suitable for retail showroom, healthcare clinic, or regional office.',
    description: '[DEMO LISTING] Premium DTCP approved commercial plot with 40-foot tar road frontage directly along the active Trichy highway corridor in Viluppuram municipality. Complete clear title documentation with Patta extracts verified.',
    features: ['DTCP Approved', '40ft Road Facing', 'Clear Title', 'Corner Plot', '3-Phase Electricity Available'],
    status: 'published',
    isComplete: true,
    isDemo: true,
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z',
  },
  {
    id: 'DEMO-PROP-002',
    title: '[DEMO] Gated Residential Villa Plot near Bus Stand',
    category: 'Residential',
    transactionType: 'Sale',
    location: 'Panruti',
    addressSummary: 'Kumbakonam Road Extension, Panruti',
    state: 'Tamil Nadu',
    country: 'India',
    landArea: 1800,
    areaUnit: 'sq.ft',
    areaSqFt: 1800,
    price: 2800000,
    priceDisplay: '₹28,00,000 [DEMO]',
    mainImage: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: '[DEMO] Ready-to-build residential layout with individual patta, potable groundwater, and immediate registry.',
    description: '[DEMO LISTING] Well-demarcated residential housing plot located in an established residential community with tar road access and street lighting in Panruti.',
    features: ['Individual Patta', 'Sweet Groundwater at 45ft', 'Street Lighting', 'Immediate Registration'],
    status: 'published',
    isComplete: true,
    isDemo: true,
    createdAt: '2026-01-20T11:30:00Z',
    updatedAt: '2026-01-20T11:30:00Z',
  },
  {
    id: 'DEMO-PROP-003',
    title: '[DEMO] Heavy Industrial Parcel in SIPCOT Phase 2',
    category: 'Industrial',
    transactionType: 'Lease',
    location: 'Cuddalore',
    addressSummary: 'SIPCOT Industrial Zone, Cuddalore',
    state: 'Tamil Nadu',
    country: 'India',
    landArea: 1.5,
    areaUnit: 'acres',
    areaSqFt: 65340,
    price: 120000,
    priceDisplay: '₹1,20,000 / month [DEMO]',
    rentLeaseTerms: 'Long-term corporate lease (5-10 years) with 6 months refundable security deposit [DEMO]',
    mainImage: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: '[DEMO] Level industrial ground with container truck turning radius, high-tension power line, and industrial drainage.',
    description: '[DEMO LISTING] Designated industrial parcel inside Cuddalore SIPCOT corridor engineered for logistics, heavy processing, or large-scale warehousing.',
    features: ['High-Tension Power Feeder', 'Direct Heavy Truck Access', 'Fire Safety Clearance', 'Industrial Effluent Boundary'],
    status: 'published',
    isComplete: true,
    isDemo: true,
    createdAt: '2026-02-01T09:15:00Z',
    updatedAt: '2026-02-01T09:15:00Z',
  },
  {
    id: 'DEMO-PROP-004',
    title: '[DEMO] Fertile Agricultural Farmland with Motor Well',
    category: 'Agricultural',
    transactionType: 'Sale',
    location: 'Viluppuram',
    addressSummary: 'Near Gingee Highway Junction, Viluppuram Taluk',
    state: 'Tamil Nadu',
    country: 'India',
    landArea: 3.2,
    areaUnit: 'acres',
    areaSqFt: 139392,
    price: 5200000,
    priceDisplay: '₹52,00,000 [DEMO]',
    mainImage: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: '[DEMO] Productive agricultural land with free agricultural electricity connection, operational borewell, and canal connectivity.',
    description: '[DEMO LISTING] Rich red loam agricultural tract suitable for organic farming, orchard development, or agribusiness with direct tractor passage.',
    features: ['Free Agri Power Service', 'Operational 7.5 HP Motor', 'Canal Irrigation Right', 'Single Owner Patta'],
    status: 'published',
    isComplete: true,
    isDemo: true,
    createdAt: '2026-02-10T14:00:00Z',
    updatedAt: '2026-02-10T14:00:00Z',
  },
  {
    id: 'DEMO-PROP-005',
    title: '[DEMO] Mixed-Use Commercial & Residential Land Parcel',
    category: 'Mixed-use',
    transactionType: 'Sale',
    location: 'Panruti',
    addressSummary: 'Main Market Road, Panruti',
    state: 'Tamil Nadu',
    country: 'India',
    landArea: 3600,
    areaUnit: 'sq.ft',
    areaSqFt: 3600,
    price: 6800000,
    priceDisplay: '₹68,00,000 [DEMO]',
    mainImage: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: '[DEMO] Zoned for ground-floor commercial shops with upper-level residential apartments in high-footfall Panruti market.',
    description: '[DEMO LISTING] Strategic mixed-use zoning plot ready for multi-story mixed construction with municipal water and underground drainage connections.',
    features: ['Mixed-Use Classification', 'UGD Connection Ready', 'Dual Road Corner', 'Clear Encumbrance Record'],
    status: 'published',
    isComplete: true,
    isDemo: true,
    createdAt: '2026-02-12T10:00:00Z',
    updatedAt: '2026-02-12T10:00:00Z',
  },
  {
    id: 'DEMO-PROP-006',
    title: '[DEMO] Transportation & Logistics Hub Ground',
    category: 'Transportation and infrastructure',
    transactionType: 'Lease',
    location: 'Cuddalore',
    addressSummary: 'Port Road & State Highway Interconnect, Cuddalore',
    state: 'Tamil Nadu',
    country: 'India',
    landArea: 2.0,
    areaUnit: 'acres',
    areaSqFt: 87120,
    price: 175000,
    priceDisplay: '₹1,75,000 / month [DEMO]',
    rentLeaseTerms: 'Triple Net (NNN) commercial lease terms with 3-year escalation cycle [DEMO]',
    mainImage: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: '[DEMO] Paved logistics and fleet parking terminal adjacent to Cuddalore port transport corridor.',
    description: '[DEMO LISTING] Reinforced compacted land parcel equipped with perimeter boundary wall, dual-gate security ingress/egress, and high-mast illumination.',
    features: ['Dual 50ft Ingress Gates', 'High-Mast Flood Lighting', 'Weighbridge Foundation Ready', '24/7 Heavy Vehicle Access'],
    status: 'published',
    isComplete: true,
    isDemo: true,
    createdAt: '2026-02-15T08:30:00Z',
    updatedAt: '2026-02-15T08:30:00Z',
  },
  {
    id: 'DEMO-PROP-007',
    title: '[DEMO] Recreational Eco-Park & Open Space Land Parcel',
    category: 'Recreational and open-space land',
    transactionType: 'Rent',
    location: 'Viluppuram',
    addressSummary: 'Lakeview Bypass Enclave, Viluppuram',
    state: 'Tamil Nadu',
    country: 'India',
    landArea: 1.2,
    areaUnit: 'acres',
    areaSqFt: 52272,
    priceDisplay: '[Price on Request / Owner to Confirm]',
    rentLeaseTerms: 'Seasonal or multi-year recreational lease agreement [DEMO]',
    mainImage: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: '[DEMO] Scenic green parcel ideal for sports turf, open-air recreational resort, or nursery.',
    description: '[DEMO LISTING] Beautifully situated open landscape parcel with water perimeter views, shaded grove perimeter, and convenient bypass connectivity.',
    features: ['Natural Lake Perimeter View', 'Fenced Boundary', 'Artesian Water Source', 'Eco-Zoned Layout'],
    status: 'published',
    isComplete: true,
    isDemo: true,
    createdAt: '2026-02-18T16:00:00Z',
    updatedAt: '2026-02-18T16:00:00Z',
  },
  {
    id: 'DEMO-PROP-008',
    title: '[DEMO] Prime Corner Commercial Plot in Central Panruti',
    category: 'Commercial',
    transactionType: 'Rent',
    location: 'Panruti',
    addressSummary: 'Gandhi Road Junction, Panruti',
    state: 'Tamil Nadu',
    country: 'India',
    landArea: 3200,
    areaUnit: 'sq.ft',
    areaSqFt: 3200,
    price: 45000,
    priceDisplay: '₹45,000 / month [DEMO]',
    rentLeaseTerms: 'Commercial rental agreement with 11-month renewable term [DEMO]',
    mainImage: 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    ],
    shortDescription: '[DEMO] Commercial plot with open yard space suitable for building material depot, automobile service, or storage.',
    description: '[DEMO LISTING] Clean commercial open land with compound wall and sliding iron gate situated within walking distance of central Panruti trade amenities.',
    features: ['Compound Wall on 4 Sides', 'Sliding Iron Gate', 'Heavy Power Connection', 'Commercial Zone'],
    status: 'published',
    isComplete: true,
    isDemo: true,
    createdAt: '2026-02-20T12:00:00Z',
    updatedAt: '2026-02-20T12:00:00Z',
  },
  // UNPUBLISHED DRAFT (MUST NEVER BE ACCESSIBLE VIA DETAIL PAGE)
  {
    id: 'DEMO-PROP-DRAFT-009',
    title: '[DEMO - DRAFT] Internal Property Review Item',
    category: 'Residential',
    transactionType: 'Sale',
    location: 'Viluppuram',
    addressSummary: 'Unverified Location',
    state: 'Tamil Nadu',
    country: 'India',
    landArea: 1200,
    areaUnit: 'sq.ft',
    areaSqFt: 1200,
    mainImage: '',
    galleryImages: [],
    shortDescription: '[DRAFT - SHOULD NEVER BE SHOWN]',
    status: 'draft',
    isComplete: true,
    isDemo: true,
    createdAt: '2026-02-21T00:00:00Z',
    updatedAt: '2026-02-21T00:00:00Z',
  },
  // INCOMPLETE (MUST NEVER BE ACCESSIBLE VIA DETAIL PAGE)
  {
    id: 'DEMO-PROP-INCOMPLETE-010',
    title: '[DEMO - INCOMPLETE] Missing Documentation Item',
    category: 'Commercial',
    transactionType: 'Sale',
    location: 'Cuddalore',
    addressSummary: 'Incomplete Survey',
    state: 'Tamil Nadu',
    country: 'India',
    landArea: 2000,
    areaUnit: 'sq.ft',
    areaSqFt: 2000,
    mainImage: '',
    galleryImages: [],
    shortDescription: '[INCOMPLETE - SHOULD NEVER BE SHOWN]',
    status: 'published',
    isComplete: false,
    isDemo: true,
    createdAt: '2026-02-22T00:00:00Z',
    updatedAt: '2026-02-22T00:00:00Z',
  },
];

// In-memory IP rate limiter: max 5 requests per 15 minutes per IP
interface RateLimitEntry {
  count: number;
  resetAt: number;
}
const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 mins
const MAX_ENQUIRIES_PER_WINDOW = 5;

export function resetRateLimits(): void {
  rateLimitMap.clear();
}

/**
 * Rate Limiter Middleware for Property Enquiries
 */
export function enquiryRateLimiter(req: Request, res: Response, next: NextFunction): any {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = rateLimitMap.get(clientIp);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(clientIp, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return next();
  }

  if (entry.count >= MAX_ENQUIRIES_PER_WINDOW) {
    return res.status(429).json({
      success: false,
      error: 'Too many enquiry submissions from this IP address. Please wait a few minutes before submitting again.',
      retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
    });
  }

  entry.count += 1;
  return next();
}

/**
 * Request Size Limit Middleware (Max 10KB)
 */
export function requestSizeLimit(maxBytes = 10240) {
  return (req: Request, res: Response, next: NextFunction): any => {
    const contentLength = Number(req.headers['content-length'] || 0);
    if (contentLength > maxBytes) {
      return res.status(413).json({
        success: false,
        error: 'Payload Too Large: Enquiry request exceeds the maximum allowed size limit of 10KB.',
      });
    }
    next();
  };
}

/**
 * GET /api/properties (Catalog listings)
 */
export function handleGetProperties(req: Request, res: Response): any {
  const {
    search,
    location,
    category,
    transactionType,
    minPrice,
    maxPrice,
    minArea,
    maxArea,
    page = '1',
    limit = '6',
  } = req.query;

  // RULE 5: Strictly reject locations outside Viluppuram, Panruti, and Cuddalore
  if (location && location !== 'All') {
    const locStr = String(location).trim();
    const matched = (ALLOWED_ESTATE_LOCATIONS as readonly string[]).find(
      (l) => l.toLowerCase() === locStr.toLowerCase()
    );

    if (!matched) {
      return res.status(400).json({
        success: false,
        error: `ZIMO Estate serves exclusively Viluppuram, Panruti, and Cuddalore, Tamil Nadu. Location '${location}' is outside the authorized service area.`,
        rejectedLocation: locStr,
      });
    }
  }

  // RULE 6: Filter only published and complete properties
  let filtered = SERVER_DEMO_PROPERTIES.filter(
    (p) => p.status === 'published' && p.isComplete === true
  );

  if (location && location !== 'All') {
    filtered = filtered.filter((p) => p.location.toLowerCase() === String(location).toLowerCase());
  }

  if (category && category !== 'All') {
    filtered = filtered.filter((p) => p.category === category);
  }

  if (transactionType && transactionType !== 'All') {
    filtered = filtered.filter((p) => p.transactionType === transactionType);
  }

  if (search && String(search).trim() !== '') {
    const q = String(search).trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.id.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
    );
  }

  if (minPrice) {
    const minP = Number(minPrice);
    if (!isNaN(minP)) {
      filtered = filtered.filter((p) => p.price !== undefined && p.price >= minP);
    }
  }

  if (maxPrice) {
    const maxP = Number(maxPrice);
    if (!isNaN(maxP)) {
      filtered = filtered.filter((p) => p.price !== undefined && p.price <= maxP);
    }
  }

  if (minArea) {
    const minA = Number(minArea);
    if (!isNaN(minA)) {
      filtered = filtered.filter((p) => (p.areaSqFt || p.landArea) >= minA);
    }
  }

  if (maxArea) {
    const maxA = Number(maxArea);
    if (!isNaN(maxA)) {
      filtered = filtered.filter((p) => (p.areaSqFt || p.landArea) <= maxA);
    }
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.max(1, Math.min(50, Number(limit) || 6));
  const total = filtered.length;
  const totalPages = Math.ceil(total / limitNum) || 1;
  const startIndex = (pageNum - 1) * limitNum;
  const properties = filtered.slice(startIndex, startIndex + limitNum);

  return res.status(200).json({
    success: true,
    data: {
      properties,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
    },
  });
}

/**
 * GET /api/properties/:id (Single Property Detail)
 * Rejects unknown, unpublished, or incomplete property references
 */
export function handleGetPropertyById(req: Request, res: Response): any {
  const propertyId = req.params.id;
  if (!propertyId) {
    return res.status(400).json({
      success: false,
      error: 'Property ID parameter is required',
    });
  }

  const property = SERVER_DEMO_PROPERTIES.find(
    (p) => p.id.toLowerCase() === propertyId.toLowerCase()
  );

  // RULE 6: Must exist, be published, and be complete
  if (!property || property.status !== 'published' || !property.isComplete) {
    return res.status(404).json({
      success: false,
      error: `Property reference "${propertyId}" was not found or is not currently published.`,
    });
  }

  return res.status(200).json({
    success: true,
    data: property,
  });
}

/**
 * POST /api/property-enquiries (Phase 5 Enquiry Workflow)
 * 1. Request size limit enforced
 * 2. Rate limiting enforced
 * 3. Server-side validation via Zod
 * 4. Honeypot spam check
 * 5. Property existence, published status, and location boundary validation
 * 6. Save to repository before reporting success
 * 7. Generic error responses; zero buyer data exposed in response
 */
export async function handlePostPropertyEnquiry(req: Request, res: Response): Promise<any> {
  // 1. Zod Validation
  const parseResult = PropertyEnquirySubmissionSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({
      success: false,
      error: 'Please verify your contact details and try again.',
      issues: parseResult.error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  const { propertyId, fullName, mobileNumber, email, message, consent, hp_website } =
    parseResult.data;

  // 2. Honeypot check
  if (hp_website && hp_website.trim() !== '') {
    // Honeypot trap filled by bot: reject
    return res.status(400).json({
      success: false,
      error: 'Submission rejected by security screening.',
    });
  }

  // 3. Verify property exists, is published, is complete, and is in approved location
  const property = SERVER_DEMO_PROPERTIES.find(
    (p) => p.id.toLowerCase() === propertyId.toLowerCase()
  );

  if (!property || property.status !== 'published' || !property.isComplete) {
    return res.status(404).json({
      success: false,
      error: 'The requested property could not be found or is not eligible for public inquiries.',
    });
  }

  const isApprovedLocation = (ALLOWED_ESTATE_LOCATIONS as readonly string[]).includes(
    property.location
  );
  if (!isApprovedLocation) {
    return res.status(400).json({
      success: false,
      error: 'ZIMO Estate operates exclusively within Viluppuram, Panruti, and Cuddalore.',
    });
  }

  try {
    // 4. Save to repository before reporting success
    const saved = await enquiryStore.saveEnquiry({
      propertyId: property.id,
      propertyTitle: property.title,
      propertyLocation: property.location,
      fullName,
      mobileNumber,
      email,
      message,
      consent,
      ipAddress: req.ip,
    });

    // Operational notification dispatch (failure MUST preserve the enquiry)
    try {
      await notificationService.sendNotification({
        event: 'new_property_enquiry',
        referenceId: saved.id,
        division: 'ZIMO Estate',
        metadata: {
          propertyId: property.id,
          propertyLocation: property.location,
        },
      });
    } catch (notifErr: any) {
      console.warn(
        `[NOTIFICATION WARNING]: Failed to dispatch property enquiry notification for ${saved.id}. Enquiry preserved: ${notifErr.message}`
      );
    }

    // 5. Success response: Return confirmation and reference ID only. NO BUYER PII ECHOED!
    return res.status(201).json({
      success: true,
      message: 'Your enquiry has been successfully registered with the local ZIMO Estate desk.',
      enquiryId: saved.id,
      propertyRef: property.id,
      timestamp: saved.createdAt,
    });
  } catch (err) {
    console.error('[ENQUIRY REPOSITORY ERROR]:', err);
    return res.status(500).json({
      success: false,
      error: 'An internal error occurred while registering your enquiry. Please retry shortly.',
    });
  }
}
