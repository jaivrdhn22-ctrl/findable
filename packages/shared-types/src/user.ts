export enum UserRole {
  OWNER = 'OWNER',
  TENANT = 'TENANT',
  STAFF = 'STAFF',
}

export interface User {
  id: string;
  phone: string;
  name?: string | null;
  passwordHash?: string | null;
  otpCode?: string | null;
  otpExpiresAt?: Date | string | null;
  role: UserRole;
  createdAt: Date | string;
  updatedAt: Date | string;
}
