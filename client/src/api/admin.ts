import type {
  PropertyListing,
  PropertyImageMetadata,
  AuditLogEntry,
  PropertyPublishStatus,
  PropertyLifecycleStatus,
} from '../../../shared/types';
import type { ApiResponse } from './client';

const API_BASE = '/api/admin';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('zimo_auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function adminRequest<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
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

export interface DashboardSummaryData {
  properties: {
    total: number;
    published: number;
    drafts: number;
    archived: number;
    byLocation: Record<string, number>;
    byLifecycle: Record<string, number>;
  };
  enquiries: {
    total: number;
    pending: number;
  };
}

export interface AdminPropertyListResponse {
  properties: PropertyListing[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminPropertyEnquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocation: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  message?: string;
  status: 'Received' | 'Reviewed' | 'Contacted' | 'Closed';
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  updatedAt: string;
}

export const adminApi = {
  // 1. Dashboard summary
  async getDashboardSummary(): Promise<ApiResponse<DashboardSummaryData>> {
    return adminRequest<DashboardSummaryData>('/estate/dashboard-summary');
  },

  // 2. Properties list with search, filter, pagination
  async getProperties(params: {
    search?: string;
    location?: string;
    category?: string;
    status?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<ApiResponse<AdminPropertyListResponse>> {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.set('search', params.search);
    if (params.location) searchParams.set('location', params.location);
    if (params.category) searchParams.set('category', params.category);
    if (params.status) searchParams.set('status', params.status);
    if (params.page) searchParams.set('page', String(params.page));
    if (params.limit) searchParams.set('limit', String(params.limit));

    const query = searchParams.toString();
    return adminRequest<AdminPropertyListResponse>(`/estate/properties${query ? `?${query}` : ''}`);
  },

  // 3. Create property
  async createProperty(data: Partial<PropertyListing>): Promise<ApiResponse<PropertyListing>> {
    return adminRequest<PropertyListing>('/estate/properties', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // 4. Update property
  async updateProperty(id: string, data: Partial<PropertyListing>): Promise<ApiResponse<PropertyListing>> {
    return adminRequest<PropertyListing>(`/estate/properties/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  // 5. Update property status & lifecycle
  async updatePropertyStatus(
    id: string,
    payload: { status?: PropertyPublishStatus; lifecycleStatus?: PropertyLifecycleStatus }
  ): Promise<ApiResponse<PropertyListing>> {
    return adminRequest<PropertyListing>(`/estate/properties/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  // 6. Archive (soft delete) property
  async archiveProperty(id: string): Promise<ApiResponse<PropertyListing>> {
    return adminRequest<PropertyListing>(`/estate/properties/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  // 7. Upload / Register image metadata
  async uploadImage(payload: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    altText?: string;
    url?: string;
  }): Promise<ApiResponse<PropertyImageMetadata>> {
    return adminRequest<PropertyImageMetadata>('/estate/upload-image', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // 8. Enquiries management
  async getEnquiries(params: {
    search?: string;
    status?: string;
    location?: string;
  } = {}): Promise<ApiResponse<AdminPropertyEnquiry[]>> {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.set('search', params.search);
    if (params.status) searchParams.set('status', params.status);
    if (params.location) searchParams.set('location', params.location);

    const query = searchParams.toString();
    return adminRequest<AdminPropertyEnquiry[]>(`/estate/enquiries${query ? `?${query}` : ''}`);
  },

  // 9. Update enquiry status
  async updateEnquiryStatus(
    id: string,
    status: 'Received' | 'Reviewed' | 'Contacted' | 'Closed'
  ): Promise<ApiResponse<AdminPropertyEnquiry>> {
    return adminRequest<AdminPropertyEnquiry>(`/estate/enquiries/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // 10. Audit logs
  async getAuditLogs(params: {
    query?: string;
    entityType?: string;
  } = {}): Promise<ApiResponse<AuditLogEntry[]>> {
    const searchParams = new URLSearchParams();
    if (params.query) searchParams.set('query', params.query);
    if (params.entityType) searchParams.set('entityType', params.entityType);

    const query = searchParams.toString();
    return adminRequest<AuditLogEntry[]>(`/audit-logs${query ? `?${query}` : ''}`);
  },
};

export default adminApi;

