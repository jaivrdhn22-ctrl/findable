'use client';

import { memo, useMemo } from 'react';
import type { SceneGraph, SceneNode } from '@findable/pg-scene';
import { SCENE_COLORS } from './scene-materials';
import { RoomNode } from './room-node';
import { BedNode } from './bed-node';
import type { SceneSelection } from '@findable/pg-scene';

interface FloorNodeProps {
  floor: SceneNode;
  graph: SceneGraph;
  activeFloorIndex: number | null;
  selection: SceneSelection | null;
  hover: SceneSelection | null;
  onSelect: (selection: SceneSelection | null) => void;
  onHover: (selection: SceneSelection | null) => void;
}

export const FloorNode = memo(function FloorNode({
  floor,
  graph,
  activeFloorIndex,
  selection,
  hover,
  onSelect,
  onHover,
}: FloorNodeProps) {
  const floorIndex = floor.visualState?.floorIndex ?? 0;
  const dimmed = activeFloorIndex !== null && activeFloorIndex !== floorIndex;

  const rooms = useMemo(
    () => graph.nodes.filter((n) => n.entityType === 'ROOM' && n.parentId === floor.id),
    [graph.nodes, floor.id],
  );

  const beds = useMemo(
    () =>
      graph.nodes.filter(
        (n) => n.entityType === 'SEAT' && rooms.some((room) => room.id === n.parentId),
      ),
    [graph.nodes, rooms],
  );

  const slabBounds = useMemo(() => {
    if (rooms.length === 0) {
      return { cx: floor.transform.position.x, cz: floor.transform.position.z, w: 4, d: 4 };
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const room of rooms) {
      const { position } = room.transform;
      const { width, depth } = room.dimensions;
      minX = Math.min(minX, position.x - width / 2);
      maxX = Math.max(maxX, position.x + width / 2);
      minZ = Math.min(minZ, position.z - depth / 2);
      maxZ = Math.max(maxZ, position.z + depth / 2);
    }
    const padding = 0.6;
    return {
      cx: (minX + maxX) / 2,
      cz: (minZ + maxZ) / 2,
      w: maxX - minX + padding * 2,
      d: maxZ - minZ + padding * 2,
    };
  }, [rooms, floor.transform.position.x, floor.transform.position.z]);

  const y = floor.transform.position.y;
  const slabOpacity = dimmed ? 0.35 : 0.95;

  return (
    <group>
      <mesh position={[slabBounds.cx, y - 0.08, slabBounds.cz]}>
        <boxGeometry args={[slabBounds.w, 0.12, slabBounds.d]} />
        <meshStandardMaterial
          color={SCENE_COLORS.floorSlab}
          transparent
          opacity={slabOpacity}
          depthWrite
        />
      </mesh>
      {rooms.map((room) => (
        <RoomNode
          key={room.id}
          node={room}
          dimmed={dimmed}
          selected={selection?.entityType === 'ROOM' && selection.entityId === room.entityId}
          hovered={hover?.entityType === 'ROOM' && hover.entityId === room.entityId}
          onSelect={onSelect}
          onHover={onHover}
        />
      ))}
      {beds.map((bed) => (
        <BedNode
          key={bed.id}
          node={bed}
          dimmed={dimmed}
          selected={selection?.entityType === 'SEAT' && selection.entityId === bed.entityId}
          hovered={hover?.entityType === 'SEAT' && hover.entityId === bed.entityId}
          onSelect={onSelect}
          onHover={onHover}
        />
      ))}
    </group>
  );
});
