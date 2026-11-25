import type { InternshipListing, InternshipApplicationRecord } from '../../../shared/types';
import type { ApiResponse } from './client';

export interface InternshipsListResponse {
  internships: InternshipListing[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const internshipsApi = {
  async getInternships(params: {
    search?: string;
    division?: string;
    workMode?: string;
    location?: string;
    categoryType?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<ApiResponse<InternshipsListResponse>> {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.set('search', params.search);
    if (params.division && params.division !== 'All') searchParams.set('division', params.division);
    if (params.workMode && params.workMode !== 'All') searchParams.set('workMode', params.workMode);
    if (params.location && params.location !== 'All') searchParams.set('location', params.location);
    if (params.categoryType && params.categoryType !== 'All') searchParams.set('categoryType', params.categoryType);
    if (params.page) searchParams.set('page', String(params.page));
    if (params.limit) searchParams.set('limit', String(params.limit));

    const queryString = searchParams.toString();
    const url = `/api/internships${queryString ? `?${queryString}` : ''}`;

    try {
      const response = await fetch(url);
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}: Failed to load internships.`,
        };
      }

      return {
        success: true,
        data: data.data,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network error loading internships.';
      return {
        success: false,
        error: message,
      };
    }
  },

  async getInternshipById(id: string): Promise<ApiResponse<InternshipListing>> {
    const url = `/api/internships/${encodeURIComponent(id)}`;

    try {
      const response = await fetch(url);
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}: Internship opening not found or expired.`,
        };
      }

      return {
        success: true,
        data: data.data,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network error loading internship details.';
      return {
        success: false,
        error: message,
      };
    }
  },

  async submitApplication(formData: FormData): Promise<ApiResponse<{
    applicationReference: string;
    internshipId: string;
    internshipTitle: string;
    status: string;
    submittedAt: string;
  }>> {
    try {
      const response = await fetch('/api/internships/applications', {
        method: 'POST',
        body: formData, // fetch will automatically set multipart/form-data boundary
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        const issuesSummary = data.issues
          ? (data.issues as Array<{ message: string }>).map((i) => i.message).join(' ')
          : undefined;
        return {
          success: false,
          error: data.error || issuesSummary || 'Failed to submit application.',
        };
      }

      return {
        success: true,
        message: data.message,
        data: data.data || {
          applicationReference: data.applicationReference,
          internshipId: '',
          internshipTitle: '',
          status: 'submitted',
          submittedAt: new Date().toISOString(),
        },
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network error communicating with application server.';
      return {
        success: false,
        error: message,
      };
    }
  },

  async getApplicationStatus(reference: string): Promise<ApiResponse<InternshipApplicationRecord>> {
    const url = `/api/internships/applications/${encodeURIComponent(reference)}/status`;

    try {
      const response = await fetch(url);
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}: Status query failed.`,
        };
      }

      return {
        success: true,
        data: data.data,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network error retrieving application status.';
      return {
        success: false,
        error: message,
      };
    }
  },
};
