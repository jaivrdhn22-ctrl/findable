import { SeatStatus, RoomType } from './pg';

export enum SpatialObjectType {
  BUILDING = 'BUILDING',
  FLOOR = 'FLOOR',
  ROOM = 'ROOM',
  SEAT = 'SEAT',
  WALL = 'WALL',
  DOOR = 'DOOR',
  WINDOW = 'WINDOW',
  CORRIDOR = 'CORRIDOR',
  STAIR = 'STAIR',
  LIFT = 'LIFT',
  BALCONY = 'BALCONY',
  COMMON_AREA = 'COMMON_AREA',
}

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface EulerRotation {
  x: number;
  y: number;
  z: number;
}

export interface Dimensions3D {
  width: number;
  height: number;
  depth: number;
}

export interface Transform3D {
  position: Vector3;
  rotation: EulerRotation;
  scale: Vector3;
}

export interface SpatialObjectMetadata {
  businessId?: string;
  label?: string;
  roomType?: RoomType;
  genderRestriction?: string | null;
  baseRent?: number;
  seatStatus?: SeatStatus;
  isPublicListed?: boolean;
  [key: string]: any;
}

export interface SpatialObject {
  id: string;
  type: SpatialObjectType;
  transform: Transform3D;
  dimensions: Dimensions3D;
  metadata: SpatialObjectMetadata;
  parentId?: string;
  childrenIds?: string[];
  visible: boolean;
  selectable: boolean;
}

export interface DigitalTwinFloor {
  id: string;
  floorNumber: number;
  label: string;
  spatialObjectId: string;
  rooms: DigitalTwinRoom[];
  walls: SpatialObject[];
  doors: SpatialObject[];
  windows: SpatialObject[];
  corridors: SpatialObject[];
  stairs: SpatialObject[];
  lifts: SpatialObject[];
  balconies: SpatialObject[];
  commonAreas: SpatialObject[];
}

export interface DigitalTwinRoom {
  id: string;
  label: string;
  roomType: RoomType;
  spatialObjectId: string;
  floorId: string;
  seats: DigitalTwinSeat[];
  walls: SpatialObject[];
  door: SpatialObject | null;
  windows: SpatialObject[];
}

export interface DigitalTwinSeat {
  id: string;
  label: string;
  spatialObjectId: string;
  roomId: string;
  status: SeatStatus;
  isPublicListed: boolean;
}

export interface DigitalTwinConfig {
  version: number;
  units: 'meters' | 'feet';
  building: SpatialObject;
  floors: DigitalTwinFloor[];
  globalObjects: SpatialObject[];
  createdAt: string;
  updatedAt: string;
}

export interface DigitalTwinViewOptions {
  showWalls: boolean;
  showDoors: boolean;
  showWindows: boolean;
  showCorridors: boolean;
  showStairs: boolean;
  showLifts: boolean;
  showBalconies: boolean;
  showCommonAreas: boolean;
  showSeats: boolean;
  floorVisibility: Record<string, boolean>;
}

export interface DigitalTwinCameraState {
  position: Vector3;
  target: Vector3;
  zoom: number;
  floorFocus?: string;
}

export interface PublicDigitalTwinConfig {
  version: number;
  units: string;
  floors: PublicDigitalTwinFloor[];
}

export interface PublicDigitalTwinFloor {
  floorNumber: number;
  label: string;
  rooms: PublicDigitalTwinRoom[];
}

export interface PublicDigitalTwinRoom {
  id: string;
  label: string;
  roomType: RoomType;
  genderRestriction?: string | null;
  capacity: number;
  availableSeats: number;
  baseRent?: number;
  hasBalcony: boolean;
  isPubliclyListed: boolean;
}