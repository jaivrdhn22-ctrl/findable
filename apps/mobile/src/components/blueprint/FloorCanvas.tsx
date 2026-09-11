import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Svg from 'react-native-svg';
import { BlueprintFloor } from '@findable/shared-types';
import { RoomShape } from './RoomShape';

interface FloorCanvasProps {
  floor: BlueprintFloor;
  onSeatSelect?: (seatId: string) => void;
}

export const FloorCanvas: React.FC<FloorCanvasProps> = ({ floor, onSeatSelect }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.floorHeader}>{floor.label || `Floor ${floor.floor_number}`}</Text>
      <View style={styles.svgContainer}>
        <Svg width="100%" height={320} viewBox="0 0 400 300">
          {floor.rooms.map((room) => (
            <RoomShape key={room.id} room={room} onSeatSelect={onSeatSelect} />
          ))}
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
  },
});
