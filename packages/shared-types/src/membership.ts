export enum MembershipStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  LEFT = 'LEFT',
  REJECTED = 'REJECTED',
}

export enum JoinCodeStatus {
  UNUSED = 'UNUSED',
  USED = 'USED',
  EXPIRED = 'EXPIRED',
}

export interface Membership {
  id: string;
  tenantId: string;
  pgId: string;
  seatId: string;
  status: MembershipStatus;
  joinDate?: Date | string | null;
  exitDate?: Date | string | null;
  joinCodeId?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface JoinCode {
  id: string;
  pgId: string;
  code: string;
  seatId?: string | null;
  expiresAt: Date | string;
  status: JoinCodeStatus;
  createdBy: string;
  createdAt: Date | string;
}
