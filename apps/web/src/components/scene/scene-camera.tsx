'use client';

import { useLayoutEffect, useRef, type ComponentRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { boundsCenter, boundsRadius, type SceneBounds } from '@findable/pg-scene';

interface SceneCameraProps {
  bounds: SceneBounds;
  focusFloorIndex: number | null;
  floorHeight: number;
}

export function SceneCamera({ bounds, focusFloorIndex, floorHeight }: SceneCameraProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();

  useLayoutEffect(() => {
    const center = boundsCenter(bounds);
    const radius = Math.max(boundsRadius(bounds), 3);

    let targetY = center.y;
    if (focusFloorIndex !== null) {
      targetY = focusFloorIndex * floorHeight + 1.2;
    }

    const target = { x: center.x, y: targetY, z: center.z };
    const distance = radius * 2.4;
    const angle = Math.PI / 4;

    camera.position.set(
      target.x + distance * Math.cos(angle),
      target.y + distance * 0.6,
      target.z + distance * Math.sin(angle),
    );
    camera.near = 0.1;
    camera.far = Math.max(distance * 10, radius * 20, 500);
    camera.lookAt(target.x, target.y, target.z);
    camera.updateProjectionMatrix();

    if (controlsRef.current) {
      controlsRef.current.target.set(target.x, target.y, target.z);
      controlsRef.current.minDistance = Math.max(radius * 0.25, 1);
      controlsRef.current.maxDistance = Math.max(radius * 8, 50);
      controlsRef.current.update();
    }
  }, [bounds, camera, focusFloorIndex, floorHeight]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan
      enableZoom
      enableRotate
      maxPolarAngle={Math.PI / 2.05}
      minPolarAngle={0.15}
    />
  );
}
