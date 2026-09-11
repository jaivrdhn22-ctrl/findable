export enum GenderType {
  BOYS = 'BOYS',
  GIRLS = 'GIRLS',
  CO_ED = 'CO_ED',
}

export enum RoomType {
  SINGLE = 'SINGLE',
  DOUBLE = 'DOUBLE',
  TRIPLE = 'TRIPLE',
  DORM = 'DORM',
}

export enum SeatStatus {
  VACANT = 'VACANT',
  OCCUPIED = 'OCCUPIED',
  RESERVED = 'RESERVED',
}

export interface PgFeatureConfig {
  enableNotices?: boolean;
  enableUtilityBilling?: boolean;
  enablePublicDiscovery?: boolean;
  enableOnlinePayments?: boolean;
  autoApproveJoinRequests?: boolean;
  [key: string]: any;
}

export interface PG {
  id: string;
  ownerId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  genderType: GenderType;
  amenities: string[];
  coverPhotos: string[];
  featureConfig: PgFeatureConfig;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Floor {
  id: string;
  pgId: string;
  floorNumber: number;
  label: string;
}

export interface Room {
  id: string;
  floorId: string;
  roomNumber: string;
  roomType: RoomType;
  genderRestriction?: string | null;
  baseRent: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Seat {
  id: string;
  roomId: string;
  label: string;
  status: SeatStatus;
  x: number;
  y: number;
  isPublicListed: boolean;
}
