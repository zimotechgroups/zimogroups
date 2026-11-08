import type {
  LandPlot,
  LandLayoutName,
  LandAvailabilityStatus,
  LandEnquiryRecord,
  LandEnquirySubmission,
} from '../../../shared/types';
import type { ApiResponse } from './client';

const API_BASE = '/api';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('zimo_auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        success: false,
        error: data.error || `HTTP ${response.status}: ${response.statusText}`,
        issues: data.issues,
      };
    }

    return {
      success: true,
      ...data,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Network communication error';
    return {
      success: false,
      error: message,
    };
  }
}

export interface PublicLandPlotsResponse {
  plots: LandPlot[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  availableLayouts: string[];
}

export interface LandPlotQueryParams {
  search?: string;
  layoutName?: string;
  plotNumber?: string;
  location?: string;
  minArea?: number;
  maxArea?: number;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface LandAnalyticsData {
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
}

export type LandAnalytics = LandAnalyticsData;

export const landApi = {
  // Public
  async getAvailablePlots(params: LandPlotQueryParams = {}): Promise<ApiResponse<PublicLandPlotsResponse>> {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.layoutName && params.layoutName !== 'All') query.set('layoutName', params.layoutName);
    if (params.plotNumber) query.set('plotNumber', params.plotNumber);
    if (params.location && params.location !== 'All') query.set('location', params.location);
    if (params.minArea) query.set('minArea', params.minArea.toString());
    if (params.maxArea) query.set('maxArea', params.maxArea.toString());
    if (params.minPrice) query.set('minPrice', params.minPrice.toString());
    if (params.maxPrice) query.set('maxPrice', params.maxPrice.toString());
    if (params.sortBy) query.set('sortBy', params.sortBy);
    if (params.sortOrder) query.set('sortOrder', params.sortOrder);
    if (params.page) query.set('page', params.page.toString());
    if (params.limit) query.set('limit', params.limit.toString());

    return request<PublicLandPlotsResponse>(`/estate/land-plots?${query.toString()}`);
  },

  async getPlotById(id: string): Promise<ApiResponse<LandPlot>> {
    return request<LandPlot>(`/estate/land-plots/${encodeURIComponent(id)}`);
  },

  // Public alias methods
  async getPublicPlots(params: LandPlotQueryParams = {}): Promise<ApiResponse<PublicLandPlotsResponse>> {
    return this.getAvailablePlots(params);
  },

  async getPublicPlotById(id: string): Promise<ApiResponse<LandPlot>> {
    return this.getPlotById(id);
  },

  async submitEnquiry(payload: LandEnquirySubmission): Promise<ApiResponse<{
    enquiryId: string;
    referenceId: string;
    interestedLayout: string;
    interestedPlotNumber: string;
    timestamp: string;
  }>> {
    const res = await request<any>('/estate/land-enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (res.success && res.data) {
      if (!res.data.referenceId && res.data.enquiryId) {
        res.data.referenceId = res.data.enquiryId;
      }
    }
    return res;
  },

  // Admin Endpoints
  async getAdminPlots(params: {
    search?: string;
    layoutName?: string;
    status?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<ApiResponse<{
    plots: LandPlot[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>> {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.layoutName && params.layoutName !== 'All') query.set('layoutName', params.layoutName);
    if (params.status && params.status !== 'All') query.set('status', params.status);
    if (params.page) query.set('page', params.page.toString());
    if (params.limit) query.set('limit', params.limit.toString());

    return request(`/admin/estate/land-plots?${query.toString()}`, {
      headers: getAuthHeader(),
    });
  },

  async getAdminPlotById(id: string): Promise<ApiResponse<LandPlot>> {
    return request<LandPlot>(`/admin/estate/land-plots/${encodeURIComponent(id)}`, {
      headers: getAuthHeader(),
    });
  },

  async createPlot(data: Partial<LandPlot>): Promise<ApiResponse<LandPlot>> {
    return request<LandPlot>('/admin/estate/land-plots', {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify(data),
    });
  },

  async updatePlot(id: string, data: Partial<LandPlot>): Promise<ApiResponse<LandPlot>> {
    return request<LandPlot>(`/admin/estate/land-plots/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: JSON.stringify(data),
    });
  },

  async updatePlotStatus(
    id: string,
    status: LandAvailabilityStatus,
    verificationNotes?: string
  ): Promise<ApiResponse<LandPlot>> {
    return request<LandPlot>(`/admin/estate/land-plots/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: getAuthHeader(),
      body: JSON.stringify({ status, verificationNotes }),
    });
  },

  async deletePlot(id: string): Promise<ApiResponse<void>> {
    return request<void>(`/admin/estate/land-plots/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getAuthHeader(),
    });
  },

  async importSchedule(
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
  ): Promise<ApiResponse<{
    importedCount: number;
    skippedCount: number;
    errors: string[];
    results: LandPlot[];
  }>> {
    return request('/admin/estate/land-plots/import', {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({ layoutName, items }),
    });
  },

  async importPlots(payload: {
    layoutName: LandLayoutName;
    plots: Array<{
      layoutName: LandLayoutName;
      plotNumber: number | string;
      totalAreaSqFt: number;
      availabilityStatus: LandAvailabilityStatus;
      village?: string;
      taluk?: string;
      district?: string;
      state?: string;
      surveyNumber?: string;
    }>;
  }): Promise<ApiResponse<{
    count: number;
    results: LandPlot[];
  }>> {
    const items = payload.plots.map((p) => ({
      plotNumber: String(p.plotNumber),
      totalAreaSqFt: p.totalAreaSqFt,
      isSoldMarked: p.availabilityStatus === 'Sold',
      surveyNumber: p.surveyNumber,
    }));

    const res = await this.importSchedule(payload.layoutName, items);
    if (res.success && res.data) {
      return {
        success: true,
        data: {
          count: res.data.importedCount,
          results: res.data.results,
        },
      };
    }
    return {
      success: false,
      error: res.error || 'Import failed',
    };
  },

  async getAnalytics(): Promise<ApiResponse<LandAnalyticsData>> {
    return request<LandAnalyticsData>('/admin/estate/land-analytics', {
      headers: getAuthHeader(),
    });
  },

  async getEnquiries(params?: {
    search?: string;
    status?: string;
    layout?: string;
  }): Promise<ApiResponse<{ enquiries: LandEnquiryRecord[] }>> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.status && params.status !== 'All') query.set('status', params.status);
    if (params?.layout && params.layout !== 'All') query.set('layout', params.layout);

    const res = await request<LandEnquiryRecord[]>(`/admin/estate/land-enquiries?${query.toString()}`, {
      headers: getAuthHeader(),
    });

    if (res.success && Array.isArray(res.data)) {
      return {
        success: true,
        data: { enquiries: res.data },
      };
    }

    return {
      success: true,
      data: { enquiries: (res.data as any)?.enquiries || [] },
    };
  },
};
