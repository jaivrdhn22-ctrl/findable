import { LAYOUT_UNIT, FLOOR_HEIGHT } from './constants';
import type { Vector3 } from './types';

export function layoutToWorldX(layoutX: number): number {
  return layoutX * LAYOUT_UNIT;
}

export function layoutToWorldZ(layoutY: number): number {
  return layoutY * LAYOUT_UNIT;
}

export function floorIndexToWorldY(floorIndex: number): number {
  return floorIndex * FLOOR_HEIGHT;
}

export function layoutSizeToWorld(size: number): number {
  return size * LAYOUT_UNIT;
}

export function roomBedPosition(
  roomOrigin: Vector3,
  roomWidth: number,
  roomDepth: number,
  bedLayoutX: number,
  bedLayoutY: number,
): Vector3 {
  const wx = layoutToWorldX(bedLayoutX);
  const wz = layoutToWorldZ(bedLayoutY);
  return {
    x: roomOrigin.x + wx + BED_CENTER_OFFSET,
    y: roomOrigin.y,
    z: roomOrigin.z + wz + BED_CENTER_OFFSET,
  };
}

const BED_CENTER_OFFSET = 0.5;

export function computeRoomOrigin(
  layoutX: number,
  layoutY: number,
  floorIndex: number,
): Vector3 {
  return {
    x: layoutToWorldX(layoutX),
    y: floorIndexToWorldY(floorIndex),
    z: layoutToWorldZ(layoutY),
  };
}
