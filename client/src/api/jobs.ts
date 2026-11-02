import type { JobOpening } from '../../../shared/types';
import type { ApiResponse } from './client';

export interface JobsListResponse {
  jobs: JobOpening[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const jobsApi = {
  async getJobs(params: {
    search?: string;
    department?: string;
    employmentType?: string;
    location?: string;
    company?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<ApiResponse<JobsListResponse>> {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.set('search', params.search);
    if (params.department && params.department !== 'All') searchParams.set('department', params.department);
    if (params.employmentType && params.employmentType !== 'All') searchParams.set('employmentType', params.employmentType);
    if (params.location && params.location !== 'All') searchParams.set('location', params.location);
    if (params.company && params.company !== 'All') searchParams.set('company', params.company);
    if (params.page) searchParams.set('page', String(params.page));
    if (params.limit) searchParams.set('limit', String(params.limit));

    const queryString = searchParams.toString();
    const url = `/api/jobs${queryString ? `?${queryString}` : ''}`;

    try {
      const response = await fetch(url);
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      return {
        success: true,
        data: data.data,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network error loading job openings.';
      return {
        success: false,
        error: message,
      };
    }
  },

  async getJobById(id: string): Promise<ApiResponse<JobOpening>> {
    const url = `/api/jobs/${encodeURIComponent(id)}`;

    try {
      const response = await fetch(url);
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}: Job opening not found or expired.`,
        };
      }

      return {
        success: true,
        data: data.data,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network error loading job details.';
      return {
        success: false,
        error: message,
      };
    }
  },

  async submitJobApplication(
    jobId: string,
    formData: FormData
  ): Promise<
    ApiResponse<{
      applicationReference: string;
      jobId: string;
      jobTitle: string;
      message: string;
    }>
  > {
    const url = `/api/jobs/${encodeURIComponent(jobId)}/applications`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        const issuesSummary = data.issues
          ? (data.issues as Array<{ message: string }>).map((i) => i.message).join(' ')
          : undefined;

        return {
          success: false,
          error: data.error || issuesSummary || `HTTP ${response.status}: Failed to submit application.`,
        };
      }

      return {
        success: true,
        data: {
          applicationReference: data.applicationReference,
          jobId: data.jobId,
          jobTitle: data.jobTitle,
          message: data.message,
        },
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network failure submitting job application.';
      return {
        success: false,
        error: message,
      };
    }
  },
};

export default jobsApi;

