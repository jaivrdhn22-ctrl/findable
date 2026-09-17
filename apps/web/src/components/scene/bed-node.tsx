'use client';

import { memo, useCallback } from 'react';
import type { SceneNode, SceneSelection } from '@findable/pg-scene';
import { OCCUPANCY_COLORS, SCENE_COLORS } from './scene-materials';

interface BedNodeProps {
  node: SceneNode;
  dimmed: boolean;
  selected: boolean;
  hovered: boolean;
  onSelect: (selection: SceneSelection) => void;
  onHover: (selection: SceneSelection | null) => void;
}

export const BedNode = memo(function BedNode({
  node,
  dimmed,
  selected,
  hovered,
  onSelect,
  onHover,
}: BedNodeProps) {
  const { position } = node.transform;
  const { width, height, depth } = node.dimensions;
  const occupancy = node.visualState?.occupancy ?? 'VACANT';
  const color = OCCUPANCY_COLORS[occupancy];
  const opacity = dimmed ? SCENE_COLORS.dimmed : selected || hovered ? 1 : 0.92;
  const emissive = selected ? color : hovered ? color : '#000000';
  const emissiveIntensity = selected ? 0.35 : hovered ? 0.2 : 0;

  const handleClick = useCallback(
    (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelect({ entityType: 'SEAT', entityId: node.entityId });
    },
    [node.entityId, onSelect],
  );

  const handlePointerOver = useCallback(
    (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onHover({ entityType: 'SEAT', entityId: node.entityId });
    },
    [node.entityId, onHover],
  );

  const handlePointerOut = useCallback(() => onHover(null), [onHover]);

  return (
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
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        roughness={0.65}
        metalness={0.05}
      />
    </mesh>
  );
});
