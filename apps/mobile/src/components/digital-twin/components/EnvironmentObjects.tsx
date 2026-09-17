import React from 'react';
import { FLOOR_HEIGHT, FLOOR_VERTICAL_SPACING } from '../FloorUtils';

export const Corridor3D: React.FC<{ corridor: any; floorY: number }> = ({ corridor, floorY }) => {
  const x = corridor.transform?.position?.x || 0;
  const z = corridor.transform?.position?.z || 0;
  const width = corridor.transform?.dimensions?.width || 2;
  const depth = corridor.transform?.dimensions?.depth || 10;
  const height = corridor.transform?.dimensions?.height || FLOOR_HEIGHT;

  return (
    <mesh position={[x, floorY + height / 2, z]} receiveShadow castShadow>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial color="#334155" roughness={0.8} metalness={0.1} />
    </mesh>
  );
};

export const Door3D: React.FC<{ door: any; floorY: number }> = ({ door, floorY }) => {
  const x = door.transform?.position?.x || 0;
  const z = door.transform?.position?.z || 0;
  const width = door.transform?.dimensions?.width || 1;
  const depth = door.transform?.dimensions?.depth || 0.2;
  const height = door.transform?.dimensions?.height || 2.2;

  return (
    <mesh position={[x, floorY + height / 2, z]} castShadow receiveShadow>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial color="#8b5e3c" roughness={0.6} metalness={0.2} />
    </mesh>
  );
};

export const Window3D: React.FC<{ window: any; floorY: number }> = ({ window, floorY }) => {
  const x = window.transform?.position?.x || 0;
  const z = window.transform?.position?.z || 0;
  const width = window.transform?.dimensions?.width || 1.5;
  const depth = window.transform?.dimensions?.depth || 0.1;
  const height = window.transform?.dimensions?.height || 1.5;

  return (
    <mesh position={[x, floorY + 1 + height / 2, z]} castShadow receiveShadow>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial
        color="#38bdf8"
        transparent
        opacity={0.3}
        roughness={0.1}
        metalness={0.9}
      />
    </mesh>
  );
};

export const Stair3D: React.FC<{ stair: any; floorY: number }> = ({ stair, floorY }) => {
  const x = stair.transform?.position?.x || 0;
  const z = stair.transform?.position?.z || 0;
  const width = stair.transform?.dimensions?.width || 2;
  const depth = stair.transform?.dimensions?.depth || 3;
  const height = stair.transform?.dimensions?.height || 5;

  const steps = 10;
  const stepHeight = height / 10;
  const stepDepth = depth / 10;

  return (
    <group position={[x, floorY, z]}>
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh
          key={i}
          position={[0, i * stepHeight + stepHeight / 2, i * stepDepth + stepDepth / 2]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width, stepHeight, stepDepth]} />
          <meshStandardMaterial color="#64748b" roughness={0.7} metalness={0.1} />
        </mesh>
      ))}
    </group>
  );
};

export const Lift3D: React.FC<{ lift: any; floorY: number }> = ({ lift, floorY }) => {
  const x = lift.transform?.position?.x || 0;
  const z = lift.transform?.position?.z || 0;
  const width = lift.transform?.dimensions?.width || 2;
  const depth = lift.transform?.dimensions?.depth || 2;
  const height = lift.transform?.dimensions?.height || 5;

  return (
    <group position={[x, floorY, z]}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, height / 2, depth / 2 + 0.05]}>
        <planeGeometry args={[width * 0.8, height * 0.8]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.5} side={2} />
      </mesh>
    </group>
  );
};

export const Balcony3D: React.FC<{ balcony: any; floorY: number }> = ({ balcony, floorY }) => {
  const x = balcony.transform?.position?.x || 0;
  const z = balcony.transform?.position?.z || 0;
  const width = balcony.transform?.dimensions?.width || 3;
  const depth = balcony.transform?.dimensions?.depth || 1.5;
  const height = balcony.transform?.dimensions?.height || 1.2;

  return (
    <group position={[x, floorY + 0.1, z]}>
      <mesh position={[0, height / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color="#1e3a5f" roughness={0.7} metalness={0.1} />
      </mesh>
      <mesh position={[0, height + 0.5, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[width / 2 + 0.1, width / 2 + 0.1, 1, 8]} />
        <meshStandardMaterial color="#64748b" roughness={0.6} />
      </mesh>
    </group>
  );
};

export const CommonArea3D: React.FC<{ area: any; floorY: number }> = ({ area, floorY }) => {
  const x = area.transform?.position?.x || 0;
  const z = area.transform?.position?.z || 0;
  const width = area.transform?.dimensions?.width || 6;
  const depth = area.transform?.dimensions?.depth || 6;
  const height = area.transform?.dimensions?.height || 3;

  return (
    <mesh position={[x, floorY + height / 2, z]} receiveShadow castShadow>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial color="#0f172a" roughness={0.8} metalness={0.1} />
    </mesh>
  );
};