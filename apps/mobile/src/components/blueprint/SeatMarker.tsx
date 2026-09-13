import React, { useRef, useState, useCallback } from 'react';
import { Rect, Text as SvgText, G, Circle } from 'react-native-svg';
import { PanResponder, GestureResponderEvent } from 'react-native';
import { BlueprintSeat, SeatStatus } from '@findable/shared-types';

interface SeatMarkerProps {
  seat: BlueprintSeat;
  isSelected?: boolean;
  isReadOnly?: boolean;
  onSelect?: (seatId: string) => void;
  onDrag?: (seatId: string, x: number, y: number) => void;
}

const BED_WIDTH = 22;
const BED_HEIGHT = 14;

const getStatusColor = (status: SeatStatus) => {
  switch (status) {
    case SeatStatus.VACANT:
      return '#22C55E';
    case SeatStatus.OCCUPIED:
      return '#EF4444';
    case SeatStatus.RESERVED:
      return '#F59E0B';
    default:
      return '#94A3B8';
  }
};

const getStatusLabel = (status: SeatStatus) => {
  switch (status) {
    case SeatStatus.VACANT:
      return 'VACANT';
    case SeatStatus.OCCUPIED:
      return 'OCCUPIED';
    case SeatStatus.RESERVED:
      return 'RESERVED';
    default:
      return 'UNKNOWN';
  }
};

export const SeatMarker: React.FC<SeatMarkerProps> = ({
  seat,
  isSelected = false,
  isReadOnly = false,
  onSelect,
  onDrag,
}) => {
  const [dragState, setDragState] = useState<{
    active: boolean;
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    initialX: seat.x,
    initialY: seat.y,
  });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !isReadOnly,
      onMoveShouldSetPanResponder: () => {
        if (isReadOnly) return false;
        return true;
      },
      onPanResponderGrant: (e: GestureResponderEvent) => {
        setDragState({
          active: true,
          startX: e.nativeEvent.locationX,
          startY: e.nativeEvent.locationY,
          initialX: seat.x,
          initialY: seat.y,
        });
      },
      onPanResponderMove: (e: GestureResponderEvent) => {
        if (!dragState.active || !onDrag) return;

        const newX = dragState.initialX + e.nativeEvent.locationX - e.nativeEvent.pageX + dragState.startX;
        const newY = dragState.initialY + e.nativeEvent.locationY - e.nativeEvent.pageY + dragState.startY;

        onDrag(seat.id, newX, newY);
      },
      onPanResponderRelease: () => {
        setDragState(prev => ({ ...prev, active: false }));
      },
      onPanResponderTerminate: () => {
        setDragState(prev => ({ ...prev, active: false }));
      },
    })
  ).current;

  const handlePress = useCallback(() => {
    if (dragState.active) return;
    onSelect?.(seat.id);
  }, [dragState.active, onSelect, seat.id]);

  const bedColor = getStatusColor(seat.status);
  const isPublic = seat.public;

  // Compute visibility as numbers (1 or 0) for opacity
  const publicIndicatorOpacity = isPublic && !isReadOnly ? 1 : 0;
  const statusBadgeOpacity = !isReadOnly ? 1 : 0;
  const selectionRingOpacity = isSelected ? 1 : 0;

  return (
    <G
      {...panResponder.panHandlers}
      onPress={handlePress}
      transform={`translate(${seat.x - BED_WIDTH / 2}, ${seat.y - BED_HEIGHT / 2})`}
    >
      {/* Bed base */}
      <Rect
        x={0}
        y={0}
        width={BED_WIDTH}
        height={BED_HEIGHT}
        rx={3}
        fill={bedColor}
        opacity={isSelected ? 1 : 0.9}
        stroke="#FFFFFF"
        strokeWidth={isSelected ? 2 : 1}
      />

      {/* Pillow */}
      <Rect
        x={BED_WIDTH - 8}
        y={2}
        width={6}
        height={BED_HEIGHT - 4}
        rx={2}
        fill="#FFFFFF"
        opacity={0.3}
      />

      {/* Mattress detail - subtle line */}
      <Rect
        x={4}
        y={BED_HEIGHT / 2 - 1}
        width={BED_WIDTH - 8}
        height={2}
        fill="#FFFFFF"
        opacity={0.15}
      />

      {/* Selection ring */}
      <Circle
        cx={BED_WIDTH / 2}
        cy={BED_HEIGHT / 2}
        r={Math.max(BED_WIDTH, BED_HEIGHT) / 2 + 4}
        fill="transparent"
        stroke="#38BDF8"
        strokeWidth={2}
        strokeDasharray="4,4"
        opacity={selectionRingOpacity}
      />

      {/* Public listing indicator */}
      <G transform={`translate(${BED_WIDTH - 10}, -8)}`} opacity={publicIndicatorOpacity}>
        <Circle cx={5} cy={5} r={5} fill="#0284C7" />
        <SvgText x={5} y={8} fill="#FFFFFF" fontSize={6} textAnchor="middle" fontWeight="bold">
          PUB
        </SvgText>
      </G>

      {/* Status badge */}
      <G transform={`translate(${-20}, ${BED_HEIGHT + 2})`} opacity={statusBadgeOpacity}>
        <Rect
          x={0}
          y={0}
          width={40}
          height={12}
          rx={4}
          fill={bedColor}
          opacity={0.9}
        />
        <SvgText
          x={20}
          y={9}
          fill="#FFFFFF"
          fontSize={7}
          fontWeight="bold"
          textAnchor="middle"
        >
          {getStatusLabel(seat.status)}
        </SvgText>
      </G>

      {/* Seat label */}
      <SvgText
        x={BED_WIDTH / 2}
        y={BED_HEIGHT + 20}
        fill="#F8FAFC"
        fontSize={9}
        fontWeight="600"
        textAnchor="middle"
      >
        {seat.label || 'S'}
      </SvgText>
    </G>
  );
};