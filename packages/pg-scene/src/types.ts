export type SceneEntityType = 'BUILDING' | 'FLOOR' | 'ROOM' | 'SEAT' | 'CORRIDOR' | 'STAIR';

export type OccupancyVisualState =
  | 'VACANT'
  | 'OCCUPIED'
  | 'RESERVED'
  | 'NOTICE_GIVEN'
  | 'VACATING';

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface SceneTransform {
  position: Vector3;
  rotation: Vector3;
  scale: Vector3;
}

export interface SceneDimensions {
  width: number;
  height: number;
  depth: number;
}

export interface SceneVisualState {
  occupancy?: OccupancyVisualState;
  selected?: boolean;
  hovered?: boolean;
  floorIndex?: number;
}

export interface SceneNode {
  id: string;
  entityType: SceneEntityType;
  entityId: string;
  parentId: string | null;
  transform: SceneTransform;
  dimensions: SceneDimensions;
  visualState?: SceneVisualState;
  label?: string;
  selectable: boolean;
  metadata?: Record<string, unknown>;
}

export interface SceneBounds {
  minX: number;
  minY: number;
  minZ: number;
  maxX: number;
  maxY: number;
  maxZ: number;
}

export interface SceneGraph {
  version: number;
  pgId: string;
  floors: SceneNode[];
  nodes: SceneNode[];
  bounds: SceneBounds;
}

export interface SceneSelection {
  entityType: 'FLOOR' | 'ROOM' | 'SEAT';
  entityId: string;
}
