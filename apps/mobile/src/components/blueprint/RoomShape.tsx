import React from 'react';
import { Rect, Text as SvgText, G } from 'react-native-svg';
import { BlueprintRoom } from '@findable/shared-types';
import { SeatMarker } from './SeatMarker';

interface RoomShapeProps {
  room: BlueprintRoom;
  onSeatSelect?: (seatId: string) => void;
}

export const RoomShape: React.FC<RoomShapeProps> = ({ room, onSeatSelect }) => {
  return (
    <G key={room.id}>
      {/* Room boundary */}
      <Rect
        x={room.x}
        y={room.y}
        width={room.w}
        height={room.h}
        fill="#1E293B"
        stroke="#38BDF8"
        strokeWidth={2}
        rx={6}
      />
      {/* Room label header */}
      <SvgText
        x={room.x + 8}
        y={room.y + 18}
        fill="#F8FAFC"
        fontSize={12}
        fontWeight="bold"
      >
        Room {room.label}
      </SvgText>

      {/* Render room seats */}
      {room.seats.map((seat) => (
        <SeatMarker key={seat.id} seat={seat} onSelect={onSeatSelect} />
      ))}
    </G>
  );
};
