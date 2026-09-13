import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Text, PanResponder, Dimensions } from 'react-native';
import Svg, { G, Line } from 'react-native-svg';
import { BlueprintFloor } from '@findable/shared-types';
import { RoomShape } from './RoomShape';

interface FloorCanvasProps {
  floor: BlueprintFloor;
  scale?: number;
  translateX?: number;
  translateY?: number;
  onScaleChange?: (scale: number) => void;
  onTranslateChange?: (x: number, y: number) => void;
  onRoomDrag?: (roomId: string, x: number, y: number, w: number, h: number) => void;
  onSeatDrag?: (seatId: string, x: number, y: number) => void;
  onSeatSelect?: (seatId: string) => void;
  onRoomSelect?: (roomId: string) => void;
  selectedRoomId?: string | null;
  selectedSeatId?: string | null;
  showGrid?: boolean;
  gridSize?: number;
  readOnly?: boolean;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CANVAS_WIDTH = SCREEN_WIDTH - 48;
const CANVAS_HEIGHT = CANVAS_WIDTH * 0.75;

export const FloorCanvas: React.FC<FloorCanvasProps> = ({
  floor,
  scale = 1,
  translateX = 0,
  translateY = 0,
  onScaleChange,
  onTranslateChange,
  onRoomDrag,
  onSeatDrag,
  onSeatSelect,
  onRoomSelect,
  selectedRoomId,
  selectedSeatId,
  showGrid = true,
  gridSize = 20,
  readOnly = false,
}) => {
  const svgRef = useRef<Svg>(null);
  const panResponder = useRef<PanResponder>(null);
  const [panState, setPanState] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);

  const panResponderHandlers = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !readOnly,
      onMoveShouldSetPanResponder: () => !readOnly,
      onPanResponderGrant: () => {
        setIsPanning(true);
      },
      onPanResponderMove: (_, gesture) => {
        if (!onTranslateChange) return;
        onTranslateChange(translateX + gesture.dx, translateY + gesture.dy);
      },
      onPanResponderRelease: () => {
        setIsPanning(false);
      },
      onPanResponderTerminate: () => {
        setIsPanning(false);
      },
    })
  ).current;

  useEffect(() => {
    if (svgRef.current) {
      (svgRef.current as any)._touchableNode = panResponderHandlers;
    }
  }, [panResponderHandlers]);

  const renderGrid = () => {
    if (!showGrid) return null;
    const lines = [];
    const width = CANVAS_WIDTH;
    const height = CANVAS_HEIGHT;
    const opacity = 0.05;

    for (let x = 0; x <= width; x += gridSize) {
      lines.push(
        <Line
          key={`grid-v-${x}`}
          x1={x}
          y1={0}
          x2={x}
          y2={height}
          stroke="#334155"
          strokeWidth={0.5}
          opacity={opacity}
        />
      );
    }
    for (let y = 0; y <= height; y += gridSize) {
      lines.push(
        <Line
          key={`grid-h-${y}`}
          x1={0}
          y1={y}
          x2={width}
          y2={y}
          stroke="#334155"
          strokeWidth={0.5}
          opacity={opacity}
        />
      );
    }
    return <G>{lines}</G>;
  };

  return (
    <View style={styles.container} {...panResponderHandlers.panHandlers}>
      <Text style={styles.floorHeader}>{floor.label || `Floor ${floor.floor_number}`}</Text>
      <View style={styles.svgContainer}>
        <Svg
          ref={svgRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
          style={[
            styles.svg,
            {
              transform: [
                { translateX },
                { translateY },
                { scale },
              ],
              transformOrigin: 'center center',
            } as any,
          ]}
        >
          {renderGrid()}
          <G>
            {floor.rooms.map((room) => (
              <RoomShape
                key={room.id}
                room={room}
                isSelected={selectedRoomId === room.id}
                isReadOnly={readOnly}
                onSelect={onRoomSelect}
                onDrag={onRoomDrag}
                onSeatSelect={onSeatSelect}
                onSeatDrag={onSeatDrag}
                selectedSeatId={selectedSeatId}
              />
            ))}
          </G>
        </Svg>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  floorHeader: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  svgContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  svg: {
    backgroundColor: '#020617',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
});