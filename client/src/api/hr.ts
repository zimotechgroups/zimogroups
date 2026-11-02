import type {
  HRUnifiedApplication,
  HROverviewMetrics,
  HRApplicationStatus,
  HRRecruitmentNote,
  JobOpening,
  JobStatus,
  InternshipListing,
  InternshipAvailabilityStatus,
} from '../../../shared/types';
export type HRResponse<T> = {
  success: boolean;
  message?: string;
  error?: string;
  issues?: Array<{ field: string; message: string }>;
} & Partial<T>;

const API_BASE = '/api/hr';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('zimo_auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function hrRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<HRResponse<T>> {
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
      } as HRResponse<T>;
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
    } as HRResponse<T>;
  }
}

export const hrApi = {
  /**
   * Get HR Overview Dashboard Metrics
   */
  async getOverview(): Promise<HRResponse<{ metrics: HROverviewMetrics }>> {
    return hrRequest<{ metrics: HROverviewMetrics }>('/overview');
  },

  /**
   * Query unified job and internship applications
   */
  async getApplications(params: {
    type?: string;
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<
    HRResponse<{
      applications: HRUnifiedApplication[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>
  > {
    const q = new URLSearchParams();
    if (params.type && params.type !== 'all') q.set('type', params.type);
    if (params.status && params.status !== 'all') q.set('status', params.status);
    if (params.search) q.set('search', params.search);
    if (params.page) q.set('page', String(params.page));
    if (params.limit) q.set('limit', String(params.limit));

    const queryStr = q.toString() ? `?${q.toString()}` : '';
    return hrRequest(`/applications${queryStr}`);
  },

  /**
   * Get application details by unique reference ID
   */
  async getApplicationById(id: string): Promise<HRResponse<{ application: HRUnifiedApplication }>> {
    return hrRequest<{ application: HRUnifiedApplication }>(`/applications/${encodeURIComponent(id)}`);
  },

  /**
   * Transition candidate status
   */
  async updateStatus(
    id: string,
    status: HRApplicationStatus,
    notes?: string
  ): Promise<HRResponse<{ application: HRUnifiedApplication }>> {
    return hrRequest<{ application: HRUnifiedApplication }>(
      `/applications/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, notes }),
      }
    );
  },

  /**
   * Record internal recruitment note
   */
  async addNote(
    id: string,
    text: string
  ): Promise<HRResponse<{ note: HRRecruitmentNote }>> {
    return hrRequest<{ note: HRRecruitmentNote }>(
      `/applications/${encodeURIComponent(id)}/notes`,
      {
        method: 'POST',
        body: JSON.stringify({ text }),
      }
    );
  },

  /**
   * Authenticated candidate resume download
   */
  async downloadResume(id: string, fileName?: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE}/applications/${encodeURIComponent(id)}/resume`, {
        headers: getAuthHeader(),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          error: errorData.error || `Failed to download resume (HTTP ${response.status})`,
        };
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName || `Resume-${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      return { success: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error initiating resume download';
      return { success: false, error: msg };
    }
  },

  /**
   * Download CSV export of recruitment applications
   */
  async downloadCsvExport(params: { type?: string; status?: string } = {}): Promise<{ success: boolean; error?: string }> {
    try {
      const q = new URLSearchParams();
      if (params.type && params.type !== 'all') q.set('type', params.type);
      if (params.status && params.status !== 'all') q.set('status', params.status);

      const queryStr = q.toString() ? `?${q.toString()}` : '';
      const response = await fetch(`${API_BASE}/export-csv${queryStr}`, {
        headers: getAuthHeader(),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          error: errorData.error || `Failed to export CSV (HTTP ${response.status})`,
        };
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `zimo-recruitment-export-${Date.now()}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      return { success: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error downloading recruitment CSV';
      return { success: false, error: msg };
    }
  },

  /**
   * Manage Job Openings
   */
  async getJobs(): Promise<HRResponse<{ jobs: JobOpening[]; total: number }>> {
    return hrRequest<{ jobs: JobOpening[]; total: number }>('/jobs');
  },

  async createJob(job: Partial<JobOpening>): Promise<HRResponse<{ job: JobOpening }>> {
    return hrRequest<{ job: JobOpening }>('/jobs', {
      method: 'POST',
      body: JSON.stringify(job),
    });
  },

  async updateJob(id: string, job: Partial<JobOpening>): Promise<HRResponse<{ job: JobOpening }>> {
    return hrRequest<{ job: JobOpening }>(`/jobs/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(job),
    });
  },

  async updateJobStatus(id: string, status: JobStatus): Promise<HRResponse<{ job: JobOpening }>> {
    return hrRequest<{ job: JobOpening }>(`/jobs/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  /**
   * Manage Internships
   */
  async getInternships(): Promise<HRResponse<{ internships: InternshipListing[]; total: number }>> {
    return hrRequest<{ internships: InternshipListing[]; total: number }>('/internships');
  },

  async createInternship(
    internship: Partial<InternshipListing>
  ): Promise<HRResponse<{ internship: InternshipListing }>> {
    return hrRequest<{ internship: InternshipListing }>('/internships', {
      method: 'POST',
      body: JSON.stringify(internship),
    });
  },

  async updateInternship(
    id: string,
    internship: Partial<InternshipListing>
  ): Promise<HRResponse<{ internship: InternshipListing }>> {
    return hrRequest<{ internship: InternshipListing }>(`/internships/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(internship),
    });
  },

  async updateInternshipStatus(
    id: string,
    status: InternshipAvailabilityStatus
  ): Promise<HRResponse<{ internship: InternshipListing }>> {
    return hrRequest<{ internship: InternshipListing }>(
      `/internships/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    );
  },
};
