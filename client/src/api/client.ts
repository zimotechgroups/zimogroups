/**
 * Type-Safe API Client Wrapper for ZIMO Groups
 */

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  issues?: Array<{ field: string; message: string }>;
}

const API_BASE = '/api';

class ApiClient {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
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

  // Health Check
  async getHealth() {
    return this.request<{ status: string; estateServiceJurisdiction: string[] }>('/health');
  }

  // Estate Inquiries
  async submitPropertyEnquiry(payload: {
    propertyId?: string;
    propertyTitle?: string;
    fullName: string;
    email: string;
    phone: string;
    targetLocation: 'Viluppuram' | 'Panruti' | 'Cuddalore';
    interestedCategory: string;
    interestedTransactionType: 'Sale' | 'Rent' | 'Lease';
    message?: string;
  }) {
    return this.request('/estate/enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Careers Application
  async submitCareerApplication(payload: {
    jobId: string;
    jobTitle: string;
    division: string;
    fullName: string;
    email: string;
    phone: string;
    experienceYears: number;
    highestEducation: string;
    portfolioUrl?: string;
    coverLetter?: string;
  }) {
    return this.request<{ applicationId?: string; message?: string }>('/careers/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // General Contact
  async submitContactMessage(payload: {
    fullName: string;
    email: string;
    phone: string;
    subject: string;
    divisionInterest: 'General' | 'ZIMO Estate' | 'ZIMO Networks' | 'Careers';
    message: string;
  }) {
    return this.request('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // ZIMO Networks Project Enquiry (Phase 7)
  async submitProjectEnquiry(payload: {
    fullName: string;
    email: string;
    organization?: string;
    serviceOfInterest: string;
    projectDescription: string;
    consent: boolean;
    hp_website?: string;
  }) {
    return this.request<{ enquiryId: string; message: string; createdAt: string }>('/project-enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
}

export const api = new ApiClient();
export default api;
