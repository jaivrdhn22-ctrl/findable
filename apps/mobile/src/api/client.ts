import { ApiResponse } from '@findable/shared-types';

declare const process: any;

const API_BASE_URL = (typeof process !== 'undefined' && process.env?.API_BASE_URL) || 'http://localhost:3000/api/v1';

export class ApiClient {
  private static token: string | null = null;

  static setAuthToken(token: string | null) {
    this.token = token;
  }

  static async request<T = any>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      const json = await response.json();
      return json;
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Network request failed',
      };
    }
  }

  // Auth API
  static requestOtp(phone: string) {
    return this.request('/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });
  }

  static verifyOtp(phone: string, otpCode: string) {
    return this.request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, otpCode }),
    });
  }

  // PG API
  static fetchPgs() {
    return this.request('/pgs');
  }

  static fetchBlueprint(pgId: string) {
    return this.request(`/pgs/${pgId}/blueprint`);
  }

  // Membership & Discovery API
  static searchDiscovery(params: Record<string, any>) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/discovery/search?${query}`);
  }
}
