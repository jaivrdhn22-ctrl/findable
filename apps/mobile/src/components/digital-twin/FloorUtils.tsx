import React from 'react';
import { Html } from '@react-three/drei';
import { DigitalTwinFloor } from '@findable/shared-types';

export const FLOOR_HEIGHT = 3;
export const FLOOR_VERTICAL_SPACING = 5;

export const FloorSelectorOverlay = ({ floors, activeFloorId, onFloorChange }: { floors: any[]; activeFloorId: string | null; onFloorChange: (floorId: string) => void }) => {
  return (
    <Html position={[0, 0, 0]} style={{ pointerEvents: 'auto', transform: 'translate(-50%, 0)' }}>
      <div style={overlayStyles.container}>
        {floors
          .sort((a, b) => b.floor_number - a.floor_number)
          .map((floor) => (
            <button
              key={floor.id}
              onClick={() => onFloorChange(floor.floor_id)}
              style={{
                ...overlayStyles.floorButton,
                backgroundColor: activeFloorId === floor.floor_id ? '#38bdf8' : '#1e293b',
                borderColor: activeFloorId === floor.floor_id ? '#38bdf8' : '#334155',
              }}
            >
              {floor.label || `Floor ${floor.floor_number}`}
            </button>
          ))}
      </div>
    </Html>
  );
};

const overlayStyles = {
  container: {
    position: 'absolute' as const,
    top: 16,
    right: 16,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 8,
    zIndex: 100,
    transform: 'translateX(-50%)',
  },
  floorButton: {
    padding: '8px 16px',
    borderRadius: 8,
    borderWidth: 1,
    color: '#f8fafc',
    fontWeight: '600',
    fontSize: 14,
    minWidth: 100,
    textAlign: 'center' as const,
  },
};

export function calculateFloorBounds(floor: any): { centerX: number; centerZ: number; width: number; depth: number } {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  
  const checkObject = (obj: any) => {
    if (!obj) return;
    const x = obj.transform?.position?.x || 0;
    const z = obj.transform?.position?.z || 0;
    const w = obj.dimensions?.width || 0;
    const d = obj.dimensions?.depth || 0;
    minX = Math.min(minX, x - w/2);
    maxX = Math.max(maxX, x + w/2);
    minZ = Math.min(minZ, z - d/2);
    maxZ = Math.max(maxZ, z + d/2);
    if (obj.children) {
      obj.children.forEach(checkObject);
    }
  };
  
  floor.rooms.forEach(checkObject);
  floor.corridors?.forEach(checkObject);
  floor.doors?.forEach(checkObject);
  floor.windows?.forEach(checkObject);
  floor.stairs?.forEach(checkObject);
  floor.lifts?.forEach(checkObject);
  floor.balconies?.forEach(checkObject);
  floor.commonAreas?.forEach(checkObject);
  
  if (minX === Infinity) return { centerX: 0, centerZ: 0, width: 20, depth: 20 };
  
  return {
    centerX: (minX + maxX) / 2,
    centerZ: (minZ + maxZ) / 2,
    width: maxX - minX + 4,
    depth: maxZ - minZ + 4,
  };
}