import { SeatStatus, RoomType } from './pg';

export interface BlueprintSeat {
  id: string;
  label?: string;
  x: number;
  y: number;
  status: SeatStatus;
  public: boolean;
}

export interface BlueprintRoom {
  id: string;
  label: string;
  roomType?: RoomType;
  floorId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  gender?: string | null;
  seats: BlueprintSeat[];
}

export interface BlueprintFloor {
  floor_id: string;
  label: string;
  floor_number: number;
  rooms: BlueprintRoom[];
}

export interface BlueprintData {
  pg_id: string;
  floors: BlueprintFloor[];
}
