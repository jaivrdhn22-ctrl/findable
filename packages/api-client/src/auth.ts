import {
  ApiResponse,
  AuthSession,
  RequestOtpRequest,
  RequestOtpResponse,
  VerifyOtpRequest,
  VerifyOtpResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
} from '@findable/shared-types';
import { ApiClient } from './client';

export function createAuthApi(client: ApiClient) {
  return {
    requestOtp(data: RequestOtpRequest): Promise<ApiResponse<RequestOtpResponse>> {
      return client.post<RequestOtpResponse>('/auth/request-otp', data);
    },

    verifyOtp(data: VerifyOtpRequest): Promise<ApiResponse<VerifyOtpResponse>> {
      return client.post<VerifyOtpResponse>('/auth/verify-otp', data);
    },

    refreshToken(data: RefreshTokenRequest): Promise<ApiResponse<RefreshTokenResponse>> {
      return client.post<RefreshTokenResponse>('/auth/refresh', data);
    },

    logout(refreshToken?: string): Promise<ApiResponse<{ message: string }>> {
      return client.post<{ message: string }>('/auth/logout', { refreshToken });
    },

    getMe(): Promise<ApiResponse<AuthSession>> {
      return client.get<AuthSession>('/auth/me');
    },
  };
}
