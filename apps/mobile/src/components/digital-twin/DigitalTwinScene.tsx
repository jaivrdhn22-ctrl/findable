import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Dimensions, Platform, Text } from 'react-native';
import { Canvas, useThree, useFrame } from '@react-three/fiber/native';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { DigitalTwinConfig, DigitalTwinFloor, Vector3, SpatialObjectType } from '@findable/shared-types';
import { Corridor3D, Door3D, Window3D, Stair3D, Lift3D, Balcony3D, CommonArea3D } from './components/EnvironmentObjects';
import { Bed3D, Text3D } from './components/RoomObjects';
import { FloorSelectorOverlay, calculateFloorBounds } from './FloorUtils';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const FLOOR_HEIGHT = 3;
const FLOOR_VERTICAL_SPACING = 5;

const DEFAULT_CAMERA_POSITION = { x: 15, y: 15, z: 15 };
const DEFAULT_CAMERA_TARGET = { x: 0, y: 1.5, z: 0 };

interface DigitalTwinSceneProps {
  digitalTwin: any;
  activeFloorId: string | null;
  onFloorChange: (floorId: string) => void;
  onObjectSelect: (objectId: string, objectType: any) => void;
  selectedObjectId: string | null;
  cameraPosition?: { x: number; y: number; z: number };
  onCameraChange?: (position: { x: number; y: number; z: number }, target: { x: number; y: number; z: number }) => void;
  isOwnerView?: boolean;
}

export const DigitalTwinScene: React.FC<DigitalTwinSceneProps> = ({
  digitalTwin,
  activeFloorId,
  onFloorChange,
  onObjectSelect,
  selectedObjectId,
  cameraPosition,
  onCameraChange,
  isOwnerView = true,
}) => {
  const [isReady, setIsReady] = useState(false);
  const [floors, setFloors] = useState<any[]>([]);
  const cameraRef = useRef<any>(null);
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (digitalTwin) {
      setFloors(digitalTwin.floors || []);
    }
  }, [digitalTwin]);

  const onCanvasReady = useCallback((state: any) => {
    cameraRef.current = state.camera;
    controlsRef.current = state.controls;
    setIsReady(true);

    if (cameraPosition) {
      state.camera.position.set(cameraPosition.x, cameraPosition.y, cameraPosition.z);
    } else {
      state.camera.position.set(15, 15, 15);
    }
    state.controls.target.set(0, 1.5, 0);
    state.controls.update();
  }, [cameraPosition]);

  useFrame((state: any) => {
    if (onCameraChange && cameraRef.current && controlsRef.current) {
      onCameraChange(
        {
          x: state.camera.position.x,
          y: state.camera.position.y,
          z: state.camera.position.z,
        },
        {
          x: state.controls?.target?.x ?? 0,
          y: state.controls?.target?.y ?? 0,
          z: state.controls?.target?.z ?? 0,
        }
      );
    }
  });

  if (!digitalTwin || !isReady) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading 3D Scene...</Text>
      </View>
    );
  }

  const twinFloors = digitalTwin.floors || [];

  return (
    <View style={styles.container} {...(Platform.OS === 'web' ? {} : {})}>
      <Canvas
        style={styles.canvas}
        onCreated={onCanvasReady}
        camera={{ position: [15, 15, 15], fov: 60, near: 0.1, far: 1000 }}
        gl={{ antialias: true, alpha: true }}
      >
        <PerspectiveCamera makeDefault position={[15, 15, 15]} />

        <OrbitControls
          ref={controlsRef}
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minZoom={0.5}
          maxZoom={50}
          minPolarAngle={0}
          maxPolarAngle={Math.PI / 2 - 0.01}
        />

        <ambientLight intensity={0.6} color="#ffffff" />
        <directionalLight position={[10, 20, 10]} intensity={0.8} color="#ffffff" castShadow />
        <directionalLight position={[-10, 15, -10]} intensity={0.4} color="#ffffff" />

        <gridHelper args={[50, 50, '#334155', '#1e293b']} position={[0, 0, 0]} />

        {twinFloors.map((floor: any) => (
          <DigitalTwinFloorView
            key={floor.id}
            floor={floor}
            isActive={floor.id === activeFloorId}
            isOwnerView={isOwnerView}
            onSelect={onObjectSelect}
            selectedId={selectedObjectId}
          />
        ))}

        {twinFloors.length > 1 && (
          <FloorSelectorOverlay
            floors={twinFloors}
            activeFloorId={activeFloorId}
            onFloorChange={onFloorChange}
          />
        )}
      </Canvas>
    </View>
  );
};

interface DigitalTwinFloorViewProps {
  floor: any;
  isActive: boolean;
  isOwnerView: boolean;
  onSelect: (objectId: string, objectType: any) => void;
  selectedId: string | null;
}

function DigitalTwinFloorView({ floor, isActive, isOwnerView, onSelect, selectedId }: DigitalTwinFloorViewProps) {
  const floorY = floor.floor_number * FLOOR_VERTICAL_SPACING;

  if (!isActive) return null;

  return (
    <group position={[0, floorY, 0]}>
      <FloorSlab floor={floor} />
      {floor.corridors?.map((corridor: any) => (
        <Corridor3D key={corridor.id} corridor={corridor} floorY={0} />
      ))}
      {floor.walls?.map((wall: any) => (
        <Wall3D key={wall.id} wall={wall} floorY={0} />
      ))}
      {floor.doors?.map((door: any) => (
        <Door3D key={door.id} door={door} floorY={0} />
      ))}
      {floor.windows?.map((window: any) => (
        <Window3D key={window.id} window={window} floorY={0} />
      ))}
      {floor.stairs?.map((stair: any) => (
        <Stair3D key={stair.id} stair={stair} floorY={0} />
      ))}
      {floor.lifts?.map((lift: any) => (
        <Lift3D key={lift.id} lift={lift} floorY={0} />
      ))}
      {floor.balconies?.map((balcony: any) => (
        <Balcony3D key={balcony.id} balcony={balcony} floorY={0} />
      ))}
      {floor.commonAreas?.map((area: any) => (
        <CommonArea3D key={area.id} area={area} floorY={0} />
      ))}
      {floor.rooms.map((room: any) => (
        <Room3D
          key={room.id}
          room={room}
          floorY={0}
          isSelected={selectedId === room.id}
          isOwnerView={isOwnerView}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}

function FloorSlab({ floor }: { floor: any }) {
  const bounds = calculateFloorBounds(floor);
  
  return (
    <mesh position={[bounds.centerX, 0, bounds.centerZ]} receiveShadow>
      <boxGeometry args={[bounds.width, 0.2, bounds.depth]} />
      <meshStandardMaterial color="#1e293b" roughness={0.8} metalness={0.1} />
    </mesh>
  );
}

function Wall3D({ wall, floorY }: { wall: any; floorY: number }) {
  const x = wall.transform?.position?.x || 0;
  const z = wall.transform?.position?.z || 0;
  const width = wall.transform?.dimensions?.width || 5;
  const depth = wall.transform?.dimensions?.depth || 0.2;
  const height = wall.transform?.dimensions?.height || FLOOR_HEIGHT;

  return (
    <mesh position={[x, floorY + height / 2, z]} castShadow receiveShadow>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial color="#64748b" roughness={0.7} metalness={0.1} />
    </mesh>
  );
}

function Room3D({ room, floorY, isSelected, isOwnerView, onSelect }: any) {
  const roomY = floorY + 0.1;
  const width = room.transform?.dimensions?.width || 4;
  const depth = room.transform?.dimensions?.depth || 4;
  const height = room.transform?.dimensions?.height || 3;
  const x = room.transform?.position?.x || 0;
  const z = room.transform?.position?.z || 0;

  const renderBeds = () => {
    if (!room.seats) return null;
    return room.seats.map((seat: any) => (
      <Bed3D
        key={seat.id}
        seat={seat}
        roomPosition={{ x, z }}
        roomSize={{ width, depth }}
        isSelected={false}
        onSelect={onSelect}
      />
    ));
  };

  return (
    <group
      position={[x, roomY + height / 2, z]}
      onClick={() => onSelect(room.id, 'ROOM')}
    >
      <mesh
        receiveShadow
        castShadow
        onPointerOver={(e: any) => e.stopPropagation()}
        onPointerOut={(e: any) => e.stopPropagation()}
      >
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color={isSelected ? '#38bdf8' : '#1e3a5f'}
          roughness={0.7}
          metalness={0.1}
          transparent
          opacity={isOwnerView ? 0.8 : 0.6}
          wireframe={isSelected}
        />
      </mesh>

      {isOwnerView && (
        <mesh position={[0, height / 2 + 0.05, 0]}>
          <planeGeometry args={[width * 0.8, depth * 0.8]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.3}
            side={2}
          />
        </mesh>
      )}

      <Text3D
        position={[0, height / 2 + 0.5, 0]}
        text={room.label}
        fontSize={0.5}
        color="#f8fafc"
      />

      {renderBeds()}
    </group>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  canvas: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#020617',
  },
  loadingText: {
    color: '#94a3b8',
    fontSize: 16,
  },
});

export default DigitalTwinScene;