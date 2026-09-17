import { GenderType, PgPropertyType, RoomType } from './pg';

export interface PgSetupBasic {
  name: string;
  description?: string;
  address: string;
  contactPhone?: string;
  contactEmail?: string;
  pgType?: PgPropertyType;
  securityDepositDefault?: number;
  lat: number;
  lng: number;
  genderType: GenderType;
  amenities: string[];
  coverPhotos: string[];
}

export interface PgSetupBed {
  label: string;
}

export interface PgSetupRoom {
  roomNumber: string;
  roomType: RoomType;
  capacity?: number;
  baseRent: number;
  genderRestriction?: string;
  beds: PgSetupBed[];
}

export interface PgSetupFloor {
  floorNumber: number;
  label: string;
  rooms: PgSetupRoom[];
}

export interface CreatePgSetupRequest {
  pg: PgSetupBasic;
  floors: PgSetupFloor[];
  applyAutoLayout?: boolean;
}
