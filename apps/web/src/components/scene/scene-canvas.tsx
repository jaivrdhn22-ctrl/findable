'use client';

import { useCallback, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import type { SceneGraph, SceneSelection } from '@findable/pg-scene';
import { FLOOR_HEIGHT } from '@findable/pg-scene';
import { FloorNode } from './floor-node';
import { SceneCamera } from './scene-camera';
import { SCENE_COLORS } from './scene-materials';

interface SceneCanvasProps {
  graph: SceneGraph;
  activeFloorIndex: number | null;
  selection: SceneSelection | null;
  hover: SceneSelection | null;
  onSelect: (selection: SceneSelection | null) => void;
  onHover: (selection: SceneSelection | null) => void;
}

function SceneContent({
  graph,
  activeFloorIndex,
  selection,
  hover,
  onSelect,
  onHover,
}: SceneCanvasProps) {
  const handleBackgroundClick = useCallback(() => onSelect(null), [onSelect]);

  const floors = useMemo(() => graph.floors, [graph.floors]);

  return (
    <>
      <color attach="background" args={[SCENE_COLORS.background]} />
      <ambientLight intensity={0.75} />
      <hemisphereLight args={['#b1c5e0', '#1a1d27', 0.45]} />
      <directionalLight position={[12, 18, 8]} intensity={1.1} castShadow={false} />
      <directionalLight position={[-8, 10, -6]} intensity={0.35} />
      <SceneCamera bounds={graph.bounds} focusFloorIndex={activeFloorIndex} floorHeight={FLOOR_HEIGHT} />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
        onClick={handleBackgroundClick}
        visible={false}
      >
        <planeGeometry args={[1000, 1000]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      {floors.map((floor) => (
        <FloorNode
          key={floor.id}
          floor={floor}
          graph={graph}
          activeFloorIndex={activeFloorIndex}
          selection={selection}
          hover={hover}
          onSelect={onSelect}
          onHover={onHover}
        />
      ))}
    </>
  );
}

export function SceneCanvas(props: SceneCanvasProps) {
  return (
    <Canvas
      shadows={false}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: false }}
      camera={{ fov: 45, near: 0.1, far: 500 }}
      className="absolute inset-0 touch-none"
      style={{ width: '100%', height: '100%' }}
    >
      <SceneContent {...props} />
    </Canvas>
  );
}
