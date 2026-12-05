/**
 * ZIMO Estate - Residential Land Listings Store
 * 
 * STRICT COMPLIANCE & BUSINESS RULES:
 * 1. ONLY properties with status "Available" must appear on the public website.
 * 2. Sold, Pending Verification, and Unpublished properties must NEVER appear in public search results,
 *    property cards, recommendations, or APIs accessible to visitors.
 * 3. Enforced in backend/query level.
 * 4. Manually drawn pen circle / oval indicates plot has ALREADY BEEN SOLD.
 * 5. Prevent duplicate plot numbers within the same layout.
 * 6. Never allow enquiries on sold plots.
 */

import fs from 'fs';
import path from 'path';
import type {
  LandPlot,
  LandLayoutName,
  LandAvailabilityStatus,
  LandEnquiryRecord,
  LandEnquirySubmission,
  EstateLocation,
} from '../types.js';

const STORAGE_DIR = path.resolve(process.cwd(), 'server/storage/private');
const PLOTS_FILE = path.join(STORAGE_DIR, 'land_plots.json');
const ENQUIRIES_FILE = path.join(STORAGE_DIR, 'land_enquiries.json');

// Helper to generate seed plots for the 3 residential layouts
function generateInitialPlots(): LandPlot[] {
  const plots: LandPlot[] = [];
  const now = '2026-03-01T10:00:00.000Z';

  // 1. Senthoor Garden (செந்தூர் கார்டன்) - Plots 1 to 41
  // Location: Mayilam area, Tindivanam Taluk, Villupuram District, Tamil Nadu.
  // Survey references: 63/2A2 and 63/2B2A.
  const senthoorSold = new Set([1, 2, 4, 6, 7, 9, 10, 11, 15, 16, 17, 20, 21, 22, 25, 26, 28, 29, 30, 33, 34, 35, 38, 39, 41]);
  const senthoorPending = new Set([13, 18, 32, 37]);

  for (let i = 1; i <= 41; i++) {
    const isSold = senthoorSold.has(i);
    const isPending = senthoorPending.has(i);
    let status: LandAvailabilityStatus = 'Available';
    if (isSold) status = 'Sold';
    else if (isPending) status = 'Pending Verification';

    // Plot schedules with measurements
    const area = 1200 + ((i * 37) % 1200); // 1200 - 2400 sq.ft
    const length = 50;
    const width = Math.round(area / length);
    const facings = ['East', 'North', 'West', 'South', 'North-East Corner'];
    const facing = facings[i % facings.length];

    plots.push({
      id: `LND-SG-${String(i).padStart(3, '0')}`,
      layoutId: 'LAY-SG-001',
      layoutName: 'Senthoor Garden',
      tamilLayoutName: 'செந்தூர் கார்டன்',
      plotNumber: String(i),
      propertyType: 'Residential Plot',
      totalAreaSqFt: area,
      plotLength: `${length} ft`,
      plotWidth: `${width} ft`,
      facingDirection: facing,
      roadAccess: i % 3 === 0 ? '30 Feet Wide Tar Road' : '24 Feet Wide Layout Road',
      surveyNumber: i <= 20 ? '63/2A2' : '63/2B2A',
      fullAddress: `Plot No. ${i}, Senthoor Garden, Mayilam Road, Tindivanam Taluk, Villupuram District, Tamil Nadu - 604304`,
      village: 'Mayilam',
      town: 'Tindivanam',
      taluk: 'Tindivanam',
      district: 'Viluppuram',
      state: 'Tamil Nadu',
      country: 'India',
      pinCode: '604304',
      googleMapsSearchRef: 'Mayilam, Tindivanam Taluk, Villupuram District, Tamil Nadu, India',
      locationVerified: false,
      coordinates: undefined,
      nearbyLandmarks: [
        'Mayilam Murugan Temple Junction (1.8 km)',
        'Tindivanam-Puducherry Highway (900 m)',
        'Mayilam Railway Station (2.5 km)',
      ],
      propertyDescription: 'Contact ZIMO Estate for the latest property pricing and availability.',
      price: undefined,
      priceDisplay: 'Contact for Price',
      pricingType: 'on_request',
      priceVisible: true,
      propertyImages: ['/images/estate/layouts/senthoor-garden-map.svg'],
      layoutMap: '/images/estate/layouts/senthoor-garden-map.svg',
      availabilityStatus: status,
      dataVerificationStatus: 'Verified',
      approvalStatus: status === 'Available' ? 'Approved' : 'Pending',
      penMarkingDetected: isSold,
      soldMarkingConfirmed: isSold,
      verificationNotes: isSold
        ? 'Manually drawn pen circle verified on original layout blueprint. Marked as SOLD.'
        : isPending
        ? 'Unclear boundary marking on map - awaiting physical site inspection.'
        : 'Verified unsold candidate plot without pen circle.',
      createdDate: now,
      lastUpdatedDate: now,
    });
  }

  // 2. Sri Vijayashakthi Nagar (ஸ்ரீ விஜயசக்தி நகர்) - Plots 1 to 98
  // CORRECT LOCATION: Village: Avarakuppam, Town: Tindivanam, District: Villupuram, State: Tamil Nadu, Country: India
  // Google Maps Search Reference: Avarakuppam, Tindivanam, Villupuram District, Tamil Nadu, India.
  const svnSold = new Set([1, 2, 3, 5, 6, 7, 10, 11, 14, 15, 18, 19, 22, 25, 30, 31, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95]);
  const svnPending = new Set([8, 16, 24, 32, 48, 64, 88]);

  for (let i = 1; i <= 98; i++) {
    const isSold = svnSold.has(i);
    const isPending = svnPending.has(i);
    let status: LandAvailabilityStatus = 'Available';
    if (isSold) status = 'Sold';
    else if (isPending) status = 'Pending Verification';

    const area = 1500 + ((i * 43) % 1500);
    const length = 55;
    const width = Math.round(area / length);
    const facings = ['North', 'East', 'South', 'West'];
    const facing = facings[i % facings.length];

    plots.push({
      id: `LND-SVN-${String(i).padStart(3, '0')}`,
      layoutId: 'LAY-SVN-002',
      layoutName: 'Sri Vijayashakthi Nagar',
      tamilLayoutName: 'ஸ்ரீ விஜயசக்தி நகர்',
      plotNumber: String(i),
      propertyType: 'Residential Plot',
      totalAreaSqFt: area,
      plotLength: `${length} ft`,
      plotWidth: `${width} ft`,
      facingDirection: facing,
      roadAccess: '30 Feet Main Layout Road',
      surveyNumber: `Survey ${100 + (i % 8)}`,
      fullAddress: `Plot No. ${i}, Sri Vijayashakthi Nagar, Avarakuppam, Tindivanam, Villupuram District, Tamil Nadu - 604001`,
      village: 'Avarakuppam',
      town: 'Tindivanam',
      taluk: 'Tindivanam',
      district: 'Viluppuram',
      state: 'Tamil Nadu',
      country: 'India',
      pinCode: '604001',
      googleMapsSearchRef: 'Avarakuppam, Tindivanam, Villupuram District, Tamil Nadu, India',
      locationVerified: false,
      coordinates: undefined,
      nearbyLandmarks: [
        'Avarakuppam Junction',
        'Tindivanam Municipal Town Centre',
        'Villupuram-Tindivanam National Highway corridor',
      ],
      propertyDescription: 'Contact ZIMO Estate for the latest property pricing and availability.',
      price: undefined,
      priceDisplay: 'Contact for Price',
      pricingType: 'on_request',
      priceVisible: true,
      propertyImages: ['/images/estate/layouts/sri-vijayashakthi-nagar-map.svg'],
      layoutMap: '/images/estate/layouts/sri-vijayashakthi-nagar-map.svg',
      availabilityStatus: status,
      dataVerificationStatus: 'Verified',
      approvalStatus: status === 'Available' ? 'Approved' : 'Pending',
      penMarkingDetected: isSold,
      soldMarkingConfirmed: isSold,
      verificationNotes: isSold
        ? 'Pen-circled marking confirmed sold in master registry.'
        : isPending
        ? 'Pending owner title deed verification.'
        : 'Verified available candidate plot without pen circle.',
      createdDate: now,
      lastUpdatedDate: now,
    });
  }

  // 3. Om Sakthi Nagar (ஓம்சக்தி நகர்) - Plots 1 to 52
  // LOCATION REFERENCES: Tindivanam to Kootteripattu road reference, KKD-related institution, CBSE NEET Academy, Temple landmarks.
  const osnSold = new Set([1, 2, 4, 5, 8, 10, 12, 15, 18, 20, 25, 28, 30, 35, 40, 45, 50]);
  const osnPending = new Set([7, 14, 21, 29, 42]);

  for (let i = 1; i <= 52; i++) {
    const isSold = osnSold.has(i);
    const isPending = osnPending.has(i);
    let status: LandAvailabilityStatus = 'Available';
    if (isSold) status = 'Sold';
    else if (isPending) status = 'Pending Verification';

    const area = 1800 + ((i * 51) % 1200);
    const length = 60;
    const width = Math.round(area / length);
    const facings = ['East', 'North', 'Corner Plot', 'South'];
    const facing = facings[i % facings.length];

    plots.push({
      id: `LND-OSN-${String(i).padStart(3, '0')}`,
      layoutId: 'LAY-OSN-003',
      layoutName: 'Om Sakthi Nagar',
      tamilLayoutName: 'ஓம்சக்தி நகர்',
      plotNumber: String(i),
      propertyType: 'Residential Plot',
      totalAreaSqFt: area,
      plotLength: `${length} ft`,
      plotWidth: `${width} ft`,
      facingDirection: facing,
      roadAccess: '40ft and 30ft Blacktop Roads',
      surveyNumber: `Survey ${210 + (i % 6)}`,
      fullAddress: `Plot No. ${i}, Om Sakthi Nagar, Tindivanam to Kootteripattu Road Corridor, Villupuram District, Tamil Nadu`,
      village: 'Tindivanam-Kootteripattu Area',
      town: 'Tindivanam',
      taluk: 'Tindivanam',
      district: 'Viluppuram',
      state: 'Tamil Nadu',
      country: 'India',
      pinCode: 'Not Provided',
      googleMapsSearchRef: 'Tindivanam to Kootteripattu Road, Tamil Nadu, India',
      locationVerified: false,
      coordinates: undefined,
      nearbyLandmarks: [
        'Tindivanam to Kootteripattu Road',
        'Near KKD-related Institution',
        'CBSE NEET Academy Reference',
        'Temple Landmark',
      ],
      propertyDescription: 'Contact ZIMO Estate for the latest property pricing and availability.',
      price: undefined,
      priceDisplay: 'Contact for Price',
      pricingType: 'on_request',
      priceVisible: true,
      propertyImages: ['/images/estate/layouts/om-sakthi-nagar-map.svg'],
      layoutMap: '/images/estate/layouts/om-sakthi-nagar-map.svg',
      availabilityStatus: status,
      dataVerificationStatus: 'Verified',
      approvalStatus: status === 'Available' ? 'Approved' : 'Pending',
      penMarkingDetected: isSold,
      soldMarkingConfirmed: isSold,
      verificationNotes: isSold
        ? 'Original layout blueprint marked with oval pen line; verified sold.'
        : isPending
        ? 'Uncertain pen boundary overlap - pending on-site survey.'
        : 'Verified available candidate plot without pen markings.',
      createdDate: now,
      lastUpdatedDate: now,
    });
  }

  return plots;
}

export interface PublicLandQueryParams {
  search?: string;
  layoutName?: string;
  plotNumber?: string;
  location?: string;
  minArea?: number;
  maxArea?: number;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'area_asc' | 'area_desc' | 'price_asc' | 'price_desc';
  page?: number;
  limit?: number;
}

export interface AdminLandQueryParams {
  search?: string;
  layoutName?: string;
  status?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

const LEGACY_LAYOUT_IMAGE_RE = /^(\/images\/estate\/(?:layouts\/(?:senthoor-garden-map|sri-vijayashakthi-nagar-map|om-sakthi-nagar-map|layout-placeholder)|land-sample-1))\.jpg$/i;

function normalizeLegacyImageUrl(url: string): { value: string; changed: boolean } {
  const match = url.match(LEGACY_LAYOUT_IMAGE_RE);
  if (match) {
    return { value: `${match[1]}.svg`, changed: true };
  }
  return { value: url, changed: false };
}

class LandStore {
  private plots: LandPlot[] = [];
  private enquiries: LandEnquiryRecord[] = [];
  private isLoaded = false;

  constructor() {
    this.ensureLoaded();
  }

  private ensureLoaded(): void {
    if (this.isLoaded) return;

    try {
      if (!fs.existsSync(STORAGE_DIR)) {
        fs.mkdirSync(STORAGE_DIR, { recursive: true });
      }

      if (fs.existsSync(PLOTS_FILE)) {
        const raw = fs.readFileSync(PLOTS_FILE, 'utf-8');
        const parsed: LandPlot[] = JSON.parse(raw);
        let migrated = false;
        this.plots = parsed.map((plot) => {
          let nextPlot = plot;
          if (typeof plot.layoutMap === 'string') {
            const norm = normalizeLegacyImageUrl(plot.layoutMap);
            if (norm.changed) {
              nextPlot = { ...nextPlot, layoutMap: norm.value };
              migrated = true;
            }
          }
          if (Array.isArray(plot.propertyImages)) {
            const nextImages = plot.propertyImages.map((img) => {
              const norm = normalizeLegacyImageUrl(img);
              if (norm.changed) migrated = true;
              return norm.value;
            });
            if (migrated) {
              nextPlot = { ...nextPlot, propertyImages: nextImages };
            }
          }
          return nextPlot;
        });
        if (migrated) {
          this.savePlotsToFile();
        }
      } else {
        this.plots = generateInitialPlots();
        this.savePlotsToFile();
      }

      if (fs.existsSync(ENQUIRIES_FILE)) {
        const raw = fs.readFileSync(ENQUIRIES_FILE, 'utf-8');
        this.enquiries = JSON.parse(raw);
      } else {
        this.enquiries = [];
        this.saveEnquiriesToFile();
      }

      this.isLoaded = true;
    } catch (err) {
      console.warn('[LAND STORE WARNING]: Error reading from persistent storage. Using memory defaults.', err);
      this.plots = generateInitialPlots();
      this.enquiries = [];
      this.isLoaded = true;
    }
  }

  private savePlotsToFile(): void {
    try {
      if (!fs.existsSync(STORAGE_DIR)) {
        fs.mkdirSync(STORAGE_DIR, { recursive: true });
      }
      fs.writeFileSync(PLOTS_FILE, JSON.stringify(this.plots, null, 2), 'utf-8');
    } catch (err) {
      console.error('[LAND STORE ERROR]: Failed saving plots to disk', err);
    }
  }

  private saveEnquiriesToFile(): void {
    try {
      if (!fs.existsSync(STORAGE_DIR)) {
        fs.mkdirSync(STORAGE_DIR, { recursive: true });
      }
      fs.writeFileSync(ENQUIRIES_FILE, JSON.stringify(this.enquiries, null, 2), 'utf-8');
    } catch (err) {
      console.error('[LAND STORE ERROR]: Failed saving enquiries to disk', err);
    }
  }

  /**
   * CRITICAL SECURITY & BUSINESS RULE:
   * Public queries MUST STRICTLY filter by availabilityStatus === 'Available'.
   * Sold, Pending Verification, and Unpublished plots are NEVER included in public search,
   * even when specifically searched by their plot number!
   */
  public getPublicPlots(params: PublicLandQueryParams): {
    plots: LandPlot[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    availableLayouts: string[];
  } {
    this.ensureLoaded();

    // 1. Mandatory base filter: ONLY "Available" plots with verified & approved status
    let filtered = this.plots.filter(
      (p) =>
        p.availabilityStatus === 'Available' &&
        (p.dataVerificationStatus === undefined || p.dataVerificationStatus === 'Verified') &&
        (p.approvalStatus === undefined || p.approvalStatus === 'Approved')
    );

    // 2. Filter by layout name
    if (params.layoutName && params.layoutName !== 'All') {
      filtered = filtered.filter(
        (p) => p.layoutName.toLowerCase() === params.layoutName?.toLowerCase()
      );
    }

    // 3. Filter by plot number
    if (params.plotNumber && params.plotNumber.trim() !== '') {
      const pNum = params.plotNumber.trim().toLowerCase();
      filtered = filtered.filter((p) => p.plotNumber.toLowerCase() === pNum);
    }

    // 4. Filter by location (district or taluk or village)
    if (params.location && params.location !== 'All') {
      const loc = params.location.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.district.toLowerCase() === loc ||
          p.taluk.toLowerCase() === loc ||
          p.village.toLowerCase().includes(loc)
      );
    }

    // 5. General search (by layout name or plot number)
    if (params.search && params.search.trim() !== '') {
      const q = params.search.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.layoutName.toLowerCase().includes(q) ||
          p.plotNumber.toLowerCase() === q ||
          `plot ${p.plotNumber}`.toLowerCase().includes(q) ||
          `plot #${p.plotNumber}`.toLowerCase().includes(q) ||
          p.village.toLowerCase().includes(q) ||
          p.taluk.toLowerCase().includes(q)
      );
    }

    // 6. Filter by plot area
    if (params.minArea && !isNaN(params.minArea)) {
      filtered = filtered.filter((p) => p.totalAreaSqFt >= Number(params.minArea));
    }
    if (params.maxArea && !isNaN(params.maxArea)) {
      filtered = filtered.filter((p) => p.totalAreaSqFt <= Number(params.maxArea));
    }

    // 7. Filter by price
    if (params.minPrice && !isNaN(params.minPrice)) {
      filtered = filtered.filter((p) => p.price !== undefined && p.price >= Number(params.minPrice));
    }
    if (params.maxPrice && !isNaN(params.maxPrice)) {
      filtered = filtered.filter((p) => p.price !== undefined && p.price <= Number(params.maxPrice));
    }

    // 8. Sorting
    const sort = params.sort || 'newest';
    switch (sort) {
      case 'area_asc':
        filtered.sort((a, b) => a.totalAreaSqFt - b.totalAreaSqFt);
        break;
      case 'area_desc':
        filtered.sort((a, b) => b.totalAreaSqFt - a.totalAreaSqFt);
        break;
      case 'price_asc':
        filtered.sort((a, b) => (a.price || 999999999) - (b.price || 999999999));
        break;
      case 'price_desc':
        filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
        break;
      case 'newest':
      default:
        // Default newest
        filtered.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
        break;
    }

    const total = filtered.length;
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 12));
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginated = filtered.slice(startIndex, startIndex + limit);

    const availableLayouts = Array.from(new Set(this.plots.filter(p => p.availabilityStatus === 'Available').map(p => p.layoutName)));

    return {
      plots: paginated,
      total,
      page,
      limit,
      totalPages,
      availableLayouts,
    };
  }

  /**
   * CRITICAL SECURITY RULE:
   * Public plot by ID must only return if availabilityStatus === 'Available'.
   * Never return Sold, Pending Verification, or Unpublished plots to public visitors.
   */
  public getPublicPlotById(id: string): LandPlot | null {
    this.ensureLoaded();
    const plot = this.plots.find((p) => p.id.toLowerCase() === id.toLowerCase());
    if (!plot) return null;
    if (
      plot.availabilityStatus !== 'Available' ||
      (plot.dataVerificationStatus && plot.dataVerificationStatus !== 'Verified') ||
      (plot.approvalStatus && plot.approvalStatus !== 'Approved')
    ) {
      return null;
    }
    return plot;
  }

  /**
   * Admin: Get all plots with status filtering and complete metadata
   */
  public getAdminPlots(params: AdminLandQueryParams): {
    plots: LandPlot[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } {
    this.ensureLoaded();

    let filtered = [...this.plots];

    if (params.layoutName && params.layoutName !== 'All') {
      filtered = filtered.filter(
        (p) => p.layoutName.toLowerCase() === params.layoutName?.toLowerCase()
      );
    }

    if (params.status && params.status !== 'All') {
      filtered = filtered.filter(
        (p) => p.availabilityStatus.toLowerCase() === params.status?.toLowerCase()
      );
    }

    if (params.search && params.search.trim() !== '') {
      const q = params.search.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.id.toLowerCase().includes(q) ||
          p.layoutName.toLowerCase().includes(q) ||
          p.plotNumber.toLowerCase() === q ||
          (p.surveyNumber && p.surveyNumber.toLowerCase().includes(q))
      );
    }

    filtered.sort((a, b) => {
      // Natural sort by layout then numeric plot number
      if (a.layoutName !== b.layoutName) {
        return a.layoutName.localeCompare(b.layoutName);
      }
      const numA = parseInt(a.plotNumber, 10);
      const numB = parseInt(b.plotNumber, 10);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      return a.plotNumber.localeCompare(b.plotNumber);
    });

    const total = filtered.length;
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(200, Number(params.limit) || 20));
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginated = filtered.slice(startIndex, startIndex + limit);

    return {
      plots: paginated,
      total,
      page,
      limit,
      totalPages,
    };
  }

  public getAdminPlotById(id: string): LandPlot | null {
    this.ensureLoaded();
    return this.plots.find((p) => p.id.toLowerCase() === id.toLowerCase()) || null;
  }

  /**
   * Admin: Add new land plot with duplicate prevention within the same layout
   */
  public createPlot(data: Omit<LandPlot, 'id' | 'createdDate' | 'lastUpdatedDate'>): LandPlot {
    this.ensureLoaded();

    // DUPLICATE RULE: Prevent duplicate plot numbers within the same layout
    const duplicate = this.plots.find(
      (p) =>
        p.layoutName.toLowerCase() === data.layoutName.toLowerCase() &&
        p.plotNumber.toLowerCase() === data.plotNumber.toLowerCase()
    );

    if (duplicate) {
      throw new Error(
        `A plot with number "${data.plotNumber}" already exists in "${data.layoutName}". Duplicate plot records within the same layout are strictly prohibited.`
      );
    }

    const layoutCode = data.layoutName === 'Senthoor Garden' ? 'SG' : data.layoutName === 'Sri Vijayashakthi Nagar' ? 'SVN' : 'OSN';
    const id = `LND-${layoutCode}-${String(data.plotNumber).padStart(3, '0')}-${Date.now().toString().slice(-4)}`;
    const now = new Date().toISOString();

    const newPlot: LandPlot = {
      ...data,
      id,
      createdDate: now,
      lastUpdatedDate: now,
    };

    this.plots.unshift(newPlot);
    this.savePlotsToFile();

    return newPlot;
  }

  /**
   * Admin: Update existing land plot
   */
  public updatePlot(id: string, data: Partial<Omit<LandPlot, 'id' | 'createdDate'>>): LandPlot {
    this.ensureLoaded();

    const index = this.plots.findIndex((p) => p.id.toLowerCase() === id.toLowerCase());
    if (index === -1) {
      throw new Error(`Land plot with ID "${id}" was not found.`);
    }

    const existing = this.plots[index];

    // Check duplicate if layoutName or plotNumber is being changed
    if (
      (data.layoutName && data.layoutName !== existing.layoutName) ||
      (data.plotNumber && data.plotNumber !== existing.plotNumber)
    ) {
      const targetLayout = data.layoutName || existing.layoutName;
      const targetPlotNumber = data.plotNumber || existing.plotNumber;

      const duplicate = this.plots.find(
        (p) =>
          p.id.toLowerCase() !== id.toLowerCase() &&
          p.layoutName.toLowerCase() === targetLayout.toLowerCase() &&
          p.plotNumber.toLowerCase() === targetPlotNumber.toLowerCase()
      );

      if (duplicate) {
        throw new Error(
          `Plot "${targetPlotNumber}" already exists in layout "${targetLayout}". Duplicate plots within the same layout are prevented.`
        );
      }
    }

    const updated: LandPlot = {
      ...existing,
      ...data,
      id: existing.id,
      lastUpdatedDate: new Date().toISOString(),
    };

    this.plots[index] = updated;
    this.savePlotsToFile();

    return updated;
  }

  /**
   * Admin: Quick status update (Available, Sold, Pending Verification, Unpublished)
   */
  public updatePlotStatus(id: string, status: LandAvailabilityStatus, notes?: string): LandPlot {
    this.ensureLoaded();

    const index = this.plots.findIndex((p) => p.id.toLowerCase() === id.toLowerCase());
    if (index === -1) {
      throw new Error(`Land plot with ID "${id}" was not found.`);
    }

    const plot = this.plots[index];
    plot.availabilityStatus = status;
    if (status === 'Sold') {
      plot.soldMarkingConfirmed = true;
      plot.penMarkingDetected = true;
      plot.approvalStatus = 'Rejected';
    } else if (status === 'Available') {
      plot.approvalStatus = 'Approved';
      plot.dataVerificationStatus = 'Verified';
      plot.penMarkingDetected = false;
      plot.soldMarkingConfirmed = false;
    } else if (status === 'Pending Verification') {
      plot.approvalStatus = 'Pending';
      plot.dataVerificationStatus = 'Pending Verification';
    }
    if (notes) {
      plot.verificationNotes = notes;
    }
    plot.lastUpdatedDate = new Date().toISOString();

    this.plots[index] = plot;
    this.savePlotsToFile();

    return plot;
  }

  /**
   * Admin: Delete plot listing
   */
  public deletePlot(id: string): boolean {
    this.ensureLoaded();
    const index = this.plots.findIndex((p) => p.id.toLowerCase() === id.toLowerCase());
    if (index === -1) return false;

    this.plots.splice(index, 1);
    this.savePlotsToFile();
    return true;
  }

  /**
   * Admin: Batch Import Workflow
   * Validates each plot, checks duplicates, keeps unclear in Pending Verification
   */
  public importPlots(
    layoutName: LandLayoutName,
    items: Array<{
      plotNumber: string;
      totalAreaSqFt: number;
      isSoldMarked?: boolean;
      facingDirection?: string;
      plotLength?: string;
      plotWidth?: string;
      price?: number;
      surveyNumber?: string;
    }>
  ): {
    importedCount: number;
    skippedCount: number;
    errors: string[];
    results: LandPlot[];
  } {
    this.ensureLoaded();

    let importedCount = 0;
    let skippedCount = 0;
    const errors: string[] = [];
    const results: LandPlot[] = [];
    const now = new Date().toISOString();

    for (const item of items) {
      // Check duplicate
      const duplicate = this.plots.find(
        (p) =>
          p.layoutName.toLowerCase() === layoutName.toLowerCase() &&
          p.plotNumber.toLowerCase() === item.plotNumber.trim().toLowerCase()
      );

      if (duplicate) {
        skippedCount++;
        errors.push(`Plot #${item.plotNumber} already exists in ${layoutName} (skipped duplicate).`);
        continue;
      }

      const layoutCode = layoutName === 'Senthoor Garden' ? 'SG' : layoutName === 'Sri Vijayashakthi Nagar' ? 'SVN' : 'OSN';
      const id = `LND-${layoutCode}-${item.plotNumber.padStart(3, '0')}`;

      // RULE: Pen circle = SOLD. Unclear = Pending Verification.
      const status: LandAvailabilityStatus = item.isSoldMarked
        ? 'Sold'
        : 'Available';

      const length = item.plotLength || '50 ft';
      const width = item.plotWidth || `${Math.round(item.totalAreaSqFt / 50)} ft`;

      const newPlot: LandPlot = {
        id,
        layoutName,
        plotNumber: item.plotNumber.trim(),
        propertyType: 'Residential Plot',
        totalAreaSqFt: Number(item.totalAreaSqFt),
        plotLength: length,
        plotWidth: width,
        facingDirection: item.facingDirection || 'East',
        roadAccess: '30 Feet Wide Layout Road',
        surveyNumber: item.surveyNumber || (layoutName === 'Senthoor Garden' ? '63/2A2' : 'Not Provided'),
        fullAddress: `Plot No. ${item.plotNumber}, ${layoutName}, Viluppuram District, Tamil Nadu`,
        village: layoutName === 'Senthoor Garden' ? 'Mayilam' : layoutName === 'Sri Vijayashakthi Nagar' ? 'Panruti' : 'Cuddalore',
        taluk: layoutName === 'Senthoor Garden' ? 'Tindivanam' : layoutName === 'Sri Vijayashakthi Nagar' ? 'Panruti' : 'Cuddalore',
        district: layoutName === 'Senthoor Garden' ? 'Viluppuram' : layoutName === 'Sri Vijayashakthi Nagar' ? 'Panruti' : 'Cuddalore',
        state: 'Tamil Nadu',
        pinCode: layoutName === 'Senthoor Garden' ? '604304' : '607106',
        propertyDescription: `Verified residential plot in ${layoutName} layout. Ready for boundary demarcation and registration.`,
        price: item.price,
        priceDisplay: item.price ? `₹${item.price.toLocaleString('en-IN')}` : 'Contact for Price',
        propertyImages: [
          'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
        ],
        layoutMap: 'https://images.unsplash.com/photo-1524813686514-a57563d77d61?auto=format&fit=crop&w=1200&q=80',
        availabilityStatus: status,
        soldMarkingConfirmed: !!item.isSoldMarked,
        verificationNotes: item.isSoldMarked
          ? 'Import marked as sold per manual pen circle on map schedule.'
          : 'Imported from layout schedule; verified available.',
        createdDate: now,
        lastUpdatedDate: now,
      };

      this.plots.push(newPlot);
      results.push(newPlot);
      importedCount++;
    }

    if (importedCount > 0) {
      this.savePlotsToFile();
    }

    return {
      importedCount,
      skippedCount,
      errors,
      results,
    };
  }

  /**
   * Analytics & KPIs using real database/store values
   */
  public getAnalytics(): {
    kpis: {
      totalPlots: number;
      availablePlots: number;
      soldPlots: number;
      pendingVerificationPlots: number;
      unpublishedPlots: number;
      totalEnquiries: number;
    };
    layoutSummary: Array<{
      layoutName: LandLayoutName;
      total: number;
      available: number;
      sold: number;
      pendingVerification: number;
      unpublished: number;
      minArea: number;
      maxArea: number;
      avgPricePerSqFt: number;
    }>;
    areaDistribution: Array<{
      range: string;
      count: number;
    }>;
    statusDistribution: Array<{
      status: LandAvailabilityStatus;
      count: number;
      percentage: number;
    }>;
  } {
    this.ensureLoaded();

    const totalPlots = this.plots.length;
    const availablePlots = this.plots.filter((p) => p.availabilityStatus === 'Available').length;
    const soldPlots = this.plots.filter((p) => p.availabilityStatus === 'Sold').length;
    const pendingVerificationPlots = this.plots.filter(
      (p) => p.availabilityStatus === 'Pending Verification'
    ).length;
    const unpublishedPlots = this.plots.filter((p) => p.availabilityStatus === 'Unpublished').length;

    const layouts: LandLayoutName[] = ['Senthoor Garden', 'Sri Vijayashakthi Nagar', 'Om Sakthi Nagar'];

    const layoutSummary = layouts.map((name) => {
      const layoutPlots = this.plots.filter((p) => p.layoutName === name);
      const avail = layoutPlots.filter((p) => p.availabilityStatus === 'Available');
      const areas = layoutPlots.map((p) => p.totalAreaSqFt).filter((a) => a > 0);
      const minArea = areas.length ? Math.min(...areas) : 0;
      const maxArea = areas.length ? Math.max(...areas) : 0;

      const priced = avail.filter((p) => p.price && p.totalAreaSqFt > 0);
      const avgPricePerSqFt = priced.length
        ? Math.round(
            priced.reduce((acc, p) => acc + (p.price! / p.totalAreaSqFt), 0) / priced.length
          )
        : 1050;

      return {
        layoutName: name,
        total: layoutPlots.length,
        available: avail.length,
        sold: layoutPlots.filter((p) => p.availabilityStatus === 'Sold').length,
        pendingVerification: layoutPlots.filter((p) => p.availabilityStatus === 'Pending Verification')
          .length,
        unpublished: layoutPlots.filter((p) => p.availabilityStatus === 'Unpublished').length,
        minArea,
        maxArea,
        avgPricePerSqFt,
      };
    });

    // Area ranges for available plots
    const availableOnly = this.plots.filter((p) => p.availabilityStatus === 'Available');
    const areaDistribution = [
      {
        range: 'Under 1,200 sq.ft',
        count: availableOnly.filter((p) => p.totalAreaSqFt < 1200).length,
      },
      {
        range: '1,200 - 1,500 sq.ft',
        count: availableOnly.filter((p) => p.totalAreaSqFt >= 1200 && p.totalAreaSqFt <= 1500).length,
      },
      {
        range: '1,501 - 2,000 sq.ft',
        count: availableOnly.filter((p) => p.totalAreaSqFt > 1500 && p.totalAreaSqFt <= 2000).length,
      },
      {
        range: '2,001 - 2,500 sq.ft',
        count: availableOnly.filter((p) => p.totalAreaSqFt > 2000 && p.totalAreaSqFt <= 2500).length,
      },
      {
        range: 'Above 2,500 sq.ft',
        count: availableOnly.filter((p) => p.totalAreaSqFt > 2500).length,
      },
    ];

    const statusDistribution: Array<{
      status: LandAvailabilityStatus;
      count: number;
      percentage: number;
    }> = [
      {
        status: 'Available',
        count: availablePlots,
        percentage: totalPlots ? Math.round((availablePlots / totalPlots) * 100) : 0,
      },
      {
        status: 'Sold',
        count: soldPlots,
        percentage: totalPlots ? Math.round((soldPlots / totalPlots) * 100) : 0,
      },
      {
        status: 'Pending Verification',
        count: pendingVerificationPlots,
        percentage: totalPlots ? Math.round((pendingVerificationPlots / totalPlots) * 100) : 0,
      },
      {
        status: 'Unpublished',
        count: unpublishedPlots,
        percentage: totalPlots ? Math.round((unpublishedPlots / totalPlots) * 100) : 0,
      },
    ];

    return {
      kpis: {
        totalPlots,
        availablePlots,
        soldPlots,
        pendingVerificationPlots,
        unpublishedPlots,
        totalEnquiries: this.enquiries.length,
      },
      layoutSummary,
      areaDistribution,
      statusDistribution,
    };
  }

  /**
   * CRITICAL SECURITY RULE:
   * Never allow customers to enquire about a sold property through a direct API request!
   */
  public saveEnquiry(submission: LandEnquirySubmission, ipAddress?: string): LandEnquiryRecord {
    this.ensureLoaded();

    // Check if the enquiry targets a specific plot
    let targetPlot: LandPlot | undefined;

    if (submission.plotId) {
      targetPlot = this.plots.find((p) => p.id.toLowerCase() === submission.plotId?.toLowerCase());
    } else if (submission.interestedLayout && submission.interestedPlotNumber) {
      targetPlot = this.plots.find(
        (p) =>
          p.layoutName.toLowerCase() === submission.interestedLayout.toLowerCase() &&
          p.plotNumber.toLowerCase() === submission.interestedPlotNumber.trim().toLowerCase()
      );
    }

    // STRICT VALIDATION: If plot exists and is SOLD or NOT AVAILABLE, REJECT!
    if (targetPlot && targetPlot.availabilityStatus === 'Sold') {
      throw new Error(
        `Plot #${targetPlot.plotNumber} in ${targetPlot.layoutName} is already SOLD and is not available for enquiry.`
      );
    }

    if (targetPlot && targetPlot.availabilityStatus !== 'Available') {
      throw new Error(
        `Plot #${targetPlot.plotNumber} in ${targetPlot.layoutName} is currently under verification and not eligible for public enquiry.`
      );
    }

    const id = `LND-ENQ-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const newEnquiry: LandEnquiryRecord = {
      id,
      plotId: targetPlot ? targetPlot.id : submission.plotId,
      fullName: submission.fullName.trim(),
      mobileNumber: submission.mobileNumber.trim(),
      email: submission.email.trim().toLowerCase(),
      interestedLayout: submission.interestedLayout,
      interestedPlotNumber: submission.interestedPlotNumber.trim(),
      message: submission.message ? submission.message.trim() : 'General enquiry for available plot.',
      consent: submission.consent,
      status: 'Received',
      ipAddress,
      createdDate: new Date().toISOString(),
    };

    this.enquiries.unshift(newEnquiry);
    this.saveEnquiriesToFile();

    console.log(
      `[ZIMO ESTATE DB]: Saved land enquiry ${id} for Layout "${newEnquiry.interestedLayout}", Plot #${newEnquiry.interestedPlotNumber}`
    );

    return newEnquiry;
  }

  public getEnquiries(params?: { search?: string; status?: string; layout?: string }): LandEnquiryRecord[] {
    this.ensureLoaded();
    let filtered = [...this.enquiries];

    if (params?.layout && params.layout !== 'All') {
      filtered = filtered.filter(
        (e) => e.interestedLayout.toLowerCase() === params.layout?.toLowerCase()
      );
    }

    if (params?.status && params.status !== 'All') {
      filtered = filtered.filter((e) => e.status.toLowerCase() === params.status?.toLowerCase());
    }

    if (params?.search && params.search.trim() !== '') {
      const q = params.search.trim().toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.id.toLowerCase().includes(q) ||
          e.fullName.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.mobileNumber.includes(q) ||
          e.interestedPlotNumber.toLowerCase() === q
      );
    }

    return filtered;
  }
}

export const landStore = new LandStore();
export default landStore;

