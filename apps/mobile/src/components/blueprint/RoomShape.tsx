import React, { useRef, useState, useCallback } from 'react';
import { Rect, Text as SvgText, G, Circle } from 'react-native-svg';
import { PanResponder, GestureResponderEvent } from 'react-native';
import { BlueprintRoom, BlueprintSeat, SeatStatus } from '@findable/shared-types';
import { SeatMarker } from './SeatMarker';

interface RoomShapeProps {
  room: BlueprintRoom;
  isSelected?: boolean;
  isReadOnly?: boolean;
  onSelect?: (roomId: string) => void;
  onDrag?: (roomId: string, x: number, y: number, w: number, h: number) => void;
  onSeatSelect?: (seatId: string) => void;
  onSeatDrag?: (seatId: string, x: number, y: number) => void;
  selectedSeatId?: string | null;
}

const RESIZE_HANDLE_SIZE = 12;
const MIN_ROOM_SIZE = 60;

export const RoomShape: React.FC<RoomShapeProps> = ({
  room,
  isSelected = false,
  isReadOnly = false,
  onSelect,
  onDrag,
  onSeatSelect,
  onSeatDrag,
  selectedSeatId,
}) => {
  const [dragState, setDragState] = useState<{
    active: boolean;
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
    initialW: number;
    initialH: number;
    resizeEdge: string | null;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    initialX: 0,
    initialY: 0,
    initialW: room.w,
    initialH: room.h,
    resizeEdge: null,
  });

  const roomRef = useRef<any>(null);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => {
        if (isReadOnly) return false;
        return true;
      },
      onMoveShouldSetPanResponder: () => {
        if (isReadOnly) return false;
        return true;
      },
      onPanResponderGrant: (e: GestureResponderEvent) => {
        const x = e.nativeEvent.locationX;
        const y = e.nativeEvent.locationY;
        let resizeEdge: string | null = null;

        if (!isReadOnly) {
          const rightEdge = room.x + room.w;
          const bottomEdge = room.y + room.h;

          if (Math.abs(x - rightEdge) < RESIZE_HANDLE_SIZE && Math.abs(y - bottomEdge) < RESIZE_HANDLE_SIZE) {
            resizeEdge = 'se';
          } else if (Math.abs(x - rightEdge) < RESIZE_HANDLE_SIZE) {
            resizeEdge = 'e';
          } else if (Math.abs(y - bottomEdge) < RESIZE_HANDLE_SIZE) {
            resizeEdge = 's';
          }
        }

        setDragState({
          active: true,
          startX: x,
          startY: y,
          initialX: room.x,
          initialY: room.y,
          initialW: room.w,
          initialH: room.h,
          resizeEdge,
        });
      },
      onPanResponderMove: (e: GestureResponderEvent) => {
        if (!dragState.active || !onDrag) return;

        const dx = e.nativeEvent.locationX - dragState.startX;
        const dy = e.nativeEvent.locationY - dragState.startY;
        let newX = dragState.initialX;
        let newY = dragState.initialY;
        let newW = dragState.initialW;
        let newH = dragState.initialH;

        if (dragState.resizeEdge) {
          if (dragState.resizeEdge.includes('e')) {
            newW = Math.max(MIN_ROOM_SIZE, dragState.initialW + dx);
          }
          if (dragState.resizeEdge.includes('s')) {
            newH = Math.max(MIN_ROOM_SIZE, dragState.initialH + dy);
          }
        } else {
          newX = dragState.initialX + dx;
          newY = dragState.initialY + dy;
        }

        onDrag(room.id, newX, newY, newW, newH);
      },
      onPanResponderRelease: () => {
        setDragState(prev => ({ ...prev, active: false }));
      },
      onPanResponderTerminate: () => {
        setDragState(prev => ({ ...prev, active: false }));
      },
    })
  ).current;

  const handlePress = (e: any) => {
    if (dragState.active) return;
    onSelect?.(room.id);
  };

  const getSeatColor = (status: SeatStatus) => {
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

  const roomTypeLabels: Record<string, string> = {
    SINGLE: '1',
    DOUBLE: '2',
    TRIPLE: '3',
    DORM: 'D',
  };

  return (
    <G
      ref={roomRef}
      {...panResponder.panHandlers}
      onPress={handlePress}
    >
      {/* Room boundary */}
      <Rect
        x={room.x}
        y={room.y}
        width={room.w}
        height={room.h}
        fill={isSelected ? '#1E3A5F' : '#1E293B'}
        stroke={isSelected ? '#38BDF8' : '#334155'}
        strokeWidth={isSelected ? 3 : 2}
        rx={6}
        strokeDasharray={isSelected ? '8,4' : 'none'}
      />

      {/* Selection highlight */}
      {isSelected && (
        <Rect
          x={room.x - 2}
          y={room.y - 2}
          width={room.w + 4}
          height={room.h + 4}
          fill="transparent"
          stroke="#38BDF8"
          strokeWidth={1}
          rx={8}
          strokeDasharray="4,4"
        />
      )}

      {/* Room label header */}
      <SvgText
        x={room.x + 8}
        y={room.y + 18}
        fill="#F8FAFC"
        fontSize={12}
        fontWeight="bold"
      >
        Room {room.label}
        {room.roomType && ` • ${roomTypeLabels[room.roomType]}`}
      </SvgText>

      {/* Gender indicator */}
      {room.gender && (
        <SvgText
          x={room.x + room.w - 8}
          y={room.y + 18}
          fill="#38BDF8"
          fontSize={10}
          fontWeight="600"
          textAnchor="end"
        >
          {room.gender}
        </SvgText>
      )}

      {/* Seat count */}
      <SvgText
        x={room.x + room.w - 8}
        y={room.y + room.h - 8}
        fill="#64748B"
        fontSize={10}
        textAnchor="end"
      >
        {room.seats.length} beds
      </SvgText>

      {/* Resize handles */}
      {!isReadOnly && isSelected && (
        <G>
          {/* Bottom-right resize handle */}
          <Circle
            cx={room.x + room.w}
            cy={room.y + room.h}
            r={RESIZE_HANDLE_SIZE / 2}
            fill="#38BDF8"
            stroke="#FFFFFF"
            strokeWidth={1}
          />
          {/* Right edge handle */}
          <Circle
            cx={room.x + room.w}
            cy={room.y + room.h / 2}
            r={RESIZE_HANDLE_SIZE / 2}
            fill="#38BDF8"
            stroke="#FFFFFF"
            strokeWidth={1}
            opacity={0.6}
          />
          {/* Bottom edge handle */}
          <Circle
            cx={room.x + room.w / 2}
            cy={room.y + room.h}
            r={RESIZE_HANDLE_SIZE / 2}
            fill="#38BDF8"
            stroke="#FFFFFF"
            strokeWidth={1}
            opacity={0.6}
          />
        </G>
      )}

      {/* Door indicator - simple representation on bottom edge center */}
      <Rect
        x={room.x + room.w / 2 - 12}
        y={room.y + room.h - 3}
        width={24}
        height={6}
        fill="#0F172A"
        stroke="#38BDF8"
        strokeWidth={1.5}
        rx={2}
      />

      {/* Render room seats */}
      {room.seats.map((seat) => (
        <SeatMarker
          key={seat.id}
          seat={seat}
          isSelected={selectedSeatId === seat.id}
          isReadOnly={isReadOnly}
          onSelect={onSeatSelect}
          onDrag={onSeatDrag}
        />
      ))}
    </G>
  );
};