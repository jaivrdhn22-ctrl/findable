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
  seatId?: string | null;
  status: MembershipStatus;
  joinDate?: Date | string | null;
  exitDate?: Date | string | null;
  joinCodeId?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface JoinRequestResponse {
  message: string;
  membership: {
    id: string;
    tenantId: string;
    pgId: string;
    seatId?: string | null;
    status: MembershipStatus;
    joinCodeId?: string | null;
    createdAt: Date | string;
  };
}

export interface JoinCodeResponse {
  id: string;
  pgId: string;
  code: string;
  seatId?: string | null;
  expiresAt: Date | string;
  status: JoinCodeStatus;
  createdBy: string;
  createdAt: Date | string;
}

export interface ValidateJoinCodeResponse {
  joinCode: {
    id: string;
    code: string;
    pgId: string;
    pgName: string;
    seatId?: string | null;
    seatLabel?: string | null;
    expiresAt: Date | string;
    status: JoinCodeStatus;
  };
}

export interface PgJoinRequest {
  id: string;
  tenantId: string;
  tenantName: string;
  tenantPhone: string;
  seatId?: string | null;
  seatLabel?: string | null;
  status: MembershipStatus;
  joinCode?: {
    id: string;
    code: string;
    expiresAt: Date | string;
  } | null;
  createdAt: Date | string;
}

export interface ReviewJoinRequestResponse {
  message: string;
  membership: {
    id: string;
    tenantId: string;
    pgId: string;
    seatId?: string | null;
    status: MembershipStatus;
    joinDate?: Date | string | null;
    createdAt: Date | string;
  };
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
