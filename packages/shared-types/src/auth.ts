import { UserRole } from './user';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  id: string;
  phone: string;
  name?: string | null;
  role: UserRole;
}

export interface AuthSession extends AuthUser {
  ownedPgCount: number;
  activeMembershipCount: number;
}

export interface RequestOtpRequest {
  phone: string;
  role?: UserRole;
}

export interface RequestOtpResponse {
  message: string;
  phone: string;
  expiresInSeconds: number;
}

export interface VerifyOtpRequest {
  phone: string;
  otpCode: string;
  role?: UserRole;
}

export interface VerifyOtpResponse extends AuthTokens {
  user: AuthUser;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}
