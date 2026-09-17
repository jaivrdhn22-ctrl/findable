import { RoomType, SeatStatus } from './pg';

export interface PgLayoutBed {
  id: string;
  label: string;
  status: SeatStatus;
  x: number;
  y: number;
}

export interface PgLayoutRoom {
  id: string;
  roomNumber: string;
  roomType: RoomType;
  capacity: number;
  x: number;
  y: number;
  width: number;
  height: number;
  beds: PgLayoutBed[];
}

export interface PgLayoutFloor {
  id: string;
  floorNumber: number;
  label: string;
  rooms: PgLayoutRoom[];
}

export interface PgLayoutData {
  pgId: string;
  floors: PgLayoutFloor[];
}

export interface PgSummary {
  floorCount: number;
  roomCount: number;
  bedCount: number;
  occupiedBeds: number;
  vacantBeds: number;
}

export interface FloorSummary {
  roomCount: number;
  occupiedBeds: number;
  vacantBeds: number;
}
