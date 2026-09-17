import React from 'react';

export const Bed3D: React.FC<{
  seat: any;
  roomPosition: { x: number; z: number };
  roomSize: { width: number; depth: number };
  isSelected: boolean;
  onSelect: (id: string, type: any) => void;
}> = ({
  seat,
  roomPosition,
  roomSize,
  isSelected,
  onSelect,
}) => {
  const bedWidth = 0.9;
  const bedDepth = 2.0;
  const bedHeight = 0.5;
  
  const seatX = seat.transform?.position?.x || 0;
  const seatZ = seat.transform?.position?.z || 0;

  const statusColor = seat.status === 'VACANT' ? '#22c55e' :
    seat.status === 'OCCUPIED' ? '#ef4444' : '#f59e0b';

  return (
    <group
      position={[
        roomPosition.x + seatX,
        0.1 + bedHeight / 2,
        roomPosition.z + seatZ
      ]}
      onClick={() => onSelect(seat.id, 'SEAT')}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[bedWidth, bedHeight, bedDepth]} />
        <meshStandardMaterial
          color={statusColor}
          roughness={0.6}
          metalness={0.1}
        />
      </mesh>

      <mesh position={[0, bedHeight / 2 + 0.15, bedDepth / 2 - 0.2]} castShadow>
        <boxGeometry args={[bedWidth * 0.8, 0.3, 0.4]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </mesh>

<mesh position={[0, bedHeight + 0.5, 0]}>
        <Text3D position={[0, bedHeight + 0.5, 0]} text={seat.label} fontSize={0.3} color="#f8fafc" />
      </mesh>

      {seat.isPublicListed && (
        <mesh position={[bedWidth / 2 + 0.3, bedHeight + 0.3, 0]}>
          <Text3D position={[bedWidth / 2 + 0.3, bedHeight + 0.3, 0]} text="PUB" fontSize={0.25} color="#38bdf8" />
        </mesh>
      )}
    </group>
  );
};

export const Text3D = ({ position, text, fontSize, color }: { position: [number, number, number]; text: string; fontSize: number; color: string }) => (
  <group position={position}>
    <mesh>
      <sphereGeometry args={[0.1, 8, 8]} />
      <meshBasicMaterial color={color} />
    </mesh>
  </group>
);