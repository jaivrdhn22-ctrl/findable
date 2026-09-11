import React from 'react';
import { Circle, Text as SvgText, G } from 'react-native-svg';
import { BlueprintSeat } from '@findable/shared-types';

interface SeatMarkerProps {
  seat: BlueprintSeat;
  onSelect?: (seatId: string) => void;
}

export const SeatMarker: React.FC<SeatMarkerProps> = ({ seat, onSelect }) => {
  const getSeatColor = (status: string) => {
    switch (status) {
      case 'VACANT':
        return '#22C55E'; // Green
      case 'OCCUPIED':
        return '#EF4444'; // Red
      case 'RESERVED':
        return '#F59E0B'; // Amber
      default:
        return '#94A3B8';
    }
  };

  return (
    <G onPress={() => onSelect && onSelect(seat.id)}>
      <Circle
        cx={seat.x}
        cy={seat.y}
        r={12}
        fill={getSeatColor(seat.status)}
        stroke="#FFFFFF"
        strokeWidth={1.5}
      />
      <SvgText
        x={seat.x}
        y={seat.y + 4}
        fill="#FFFFFF"
        fontSize={10}
        fontWeight="bold"
        textAnchor="middle"
      >
        {seat.label || 'S'}
      </SvgText>
    </G>
  );
};
