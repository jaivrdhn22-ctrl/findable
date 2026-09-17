import type { PgLayoutData } from '@findable/shared-types';
import {
  BED_DEPTH,
  BED_HEIGHT,
  BED_WIDTH,
  FLOOR_SLAB_THICKNESS,
  SCENE_GRAPH_VERSION,
  WALL_HEIGHT,
  WALL_THICKNESS,
} from './constants';
import { computeSceneBounds } from './bounds';
import {
  computeRoomOrigin,
  layoutSizeToWorld,
  layoutToWorldX,
  layoutToWorldZ,
  floorIndexToWorldY,
} from './layout-to-world';
import { mapSeatStatusToOccupancy } from './occupancy';
import type { SceneGraph, SceneNode } from './types';

function nodeId(entityType: string, entityId: string): string {
  return `${entityType.toLowerCase()}:${entityId}`;
}

function defaultTransform(x: number, y: number, z: number) {
  return {
    position: { x, y, z },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  };
}

export function buildSceneGraph(layout: PgLayoutData): SceneGraph {
  const nodes: SceneNode[] = [];
  const floorNodes: SceneNode[] = [];

  const buildingId = nodeId('BUILDING', layout.pgId);
  const buildingNode: SceneNode = {
    id: buildingId,
    entityType: 'BUILDING',
    entityId: layout.pgId,
    parentId: null,
    transform: defaultTransform(0, 0, 0),
    dimensions: { width: 0, height: 0, depth: 0 },
    label: 'Building',
    selectable: false,
  };
  nodes.push(buildingNode);

  const sortedFloors = [...layout.floors].sort((a, b) => a.floorNumber - b.floorNumber);

  sortedFloors.forEach((floor, floorIndex) => {
    const floorNodeId = nodeId('FLOOR', floor.id);
    const floorY = floorIndexToWorldY(floorIndex);

    const floorNode: SceneNode = {
      id: floorNodeId,
      entityType: 'FLOOR',
      entityId: floor.id,
      parentId: buildingId,
      transform: defaultTransform(0, floorY, 0),
      dimensions: { width: 0, height: FLOOR_SLAB_THICKNESS, depth: 0 },
      label: floor.label,
      selectable: true,
      visualState: { floorIndex },
      metadata: { floorNumber: floor.floorNumber },
    };
    nodes.push(floorNode);
    floorNodes.push(floorNode);

    const sortedRooms = [...floor.rooms].sort((a, b) => a.roomNumber.localeCompare(b.roomNumber));

    for (const room of sortedRooms) {
      const roomWorldWidth = layoutSizeToWorld(room.width);
      const roomWorldDepth = layoutSizeToWorld(room.height);
      const roomOrigin = computeRoomOrigin(room.x, room.y, floorIndex);

      const roomNodeId = nodeId('ROOM', room.id);
      const roomCenterX = roomOrigin.x + roomWorldWidth / 2;
      const roomCenterZ = roomOrigin.z + roomWorldDepth / 2;

      const roomNode: SceneNode = {
        id: roomNodeId,
        entityType: 'ROOM',
        entityId: room.id,
        parentId: floorNodeId,
        transform: defaultTransform(roomCenterX, floorY + WALL_HEIGHT / 2, roomCenterZ),
        dimensions: {
          width: roomWorldWidth,
          height: WALL_HEIGHT,
          depth: roomWorldDepth,
        },
        label: room.roomNumber,
        selectable: true,
        visualState: { floorIndex },
        metadata: {
          roomType: room.roomType,
          capacity: room.capacity,
          bedCount: room.beds.length,
          layoutX: room.x,
          layoutY: room.y,
          layoutWidth: room.width,
          layoutHeight: room.height,
        },
      };
      nodes.push(roomNode);

      const sortedBeds = [...room.beds].sort((a, b) => a.label.localeCompare(b.label));

      for (const bed of sortedBeds) {
        const bedWorldX = layoutToWorldX(bed.x);
        const bedWorldZ = layoutToWorldZ(bed.y);
        const bedX = roomOrigin.x + bedWorldX + BED_WIDTH / 2;
        const bedZ = roomOrigin.z + bedWorldZ + BED_DEPTH / 2;

        const bedNode: SceneNode = {
          id: nodeId('SEAT', bed.id),
          entityType: 'SEAT',
          entityId: bed.id,
          parentId: roomNodeId,
          transform: defaultTransform(bedX, floorY + BED_HEIGHT / 2, bedZ),
          dimensions: { width: BED_WIDTH, height: BED_HEIGHT, depth: BED_DEPTH },
          label: bed.label,
          selectable: true,
          visualState: {
            occupancy: mapSeatStatusToOccupancy(bed.status),
            floorIndex,
          },
          metadata: {
            roomId: room.id,
            roomNumber: room.roomNumber,
            floorId: floor.id,
            floorLabel: floor.label,
            status: bed.status,
          },
        };
        nodes.push(bedNode);
      }
    }
  });

  const bounds = computeSceneBounds(nodes.filter((n) => n.entityType !== 'BUILDING'));

  const buildingBounds = nodes.filter((n) => n.entityType === 'ROOM' || n.entityType === 'FLOOR');
  if (buildingBounds.length > 0) {
    const b = computeSceneBounds(buildingBounds);
    buildingNode.dimensions = {
      width: b.maxX - b.minX,
      height: b.maxY - b.minY,
      depth: b.maxZ - b.minZ,
    };
    buildingNode.transform.position = {
      x: (b.minX + b.maxX) / 2,
      y: (b.minY + b.maxY) / 2,
      z: (b.minZ + b.maxZ) / 2,
    };
  }

  return {
    version: SCENE_GRAPH_VERSION,
    pgId: layout.pgId,
    floors: floorNodes,
    nodes,
    bounds,
  };
}

export { WALL_THICKNESS };
