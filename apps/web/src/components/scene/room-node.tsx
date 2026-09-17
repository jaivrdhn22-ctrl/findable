'use client';

import { memo, useCallback } from 'react';
import { Edges } from '@react-three/drei';
import type { SceneNode, SceneSelection } from '@findable/pg-scene';
import { SCENE_COLORS } from './scene-materials';

interface RoomNodeProps {
  node: SceneNode;
  dimmed: boolean;
  selected: boolean;
  hovered: boolean;
  onSelect: (selection: SceneSelection) => void;
  onHover: (selection: SceneSelection | null) => void;
}

export const RoomNode = memo(function RoomNode({
  node,
  dimmed,
  selected,
  hovered,
  onSelect,
  onHover,
}: RoomNodeProps) {
  const { position } = node.transform;
  const { width, height, depth } = node.dimensions;
  const opacity = dimmed ? SCENE_COLORS.dimmed : selected ? 0.72 : hovered ? 0.58 : 0.48;
  const color = selected ? SCENE_COLORS.roomSelected : hovered ? SCENE_COLORS.roomHover : SCENE_COLORS.roomFill;

  const handleClick = useCallback(
    (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelect({ entityType: 'ROOM', entityId: node.entityId });
    },
    [node.entityId, onSelect],
  );

  const handlePointerOver = useCallback(
    (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onHover({ entityType: 'ROOM', entityId: node.entityId });
    },
    [node.entityId, onHover],
  );

  const handlePointerOut = useCallback(() => onHover(null), [onHover]);

  return (
    <group>
      <mesh
        position={[position.x, position.y, position.z]}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={opacity}
          roughness={0.85}
          depthWrite={opacity >= 0.5}
        />
        <Edges color={SCENE_COLORS.wallEdge} threshold={15} />
      </mesh>
    </group>
  );
});
