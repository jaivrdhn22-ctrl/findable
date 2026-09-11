import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { FloorCanvas } from '../../components/blueprint/FloorCanvas';
import { BlueprintFloor, SeatStatus } from '@findable/shared-types';

export const BlueprintEditorScreen = () => {
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);

  const sampleFloor: BlueprintFloor = {
    floor_id: 'floor-1',
    label: '1st Floor - Boys Wing',
    floor_number: 1,
    rooms: [
      {
        id: 'room-101',
        label: '101',
        x: 10,
        y: 10,
        w: 160,
        h: 120,
        gender: 'BOYS',
        seats: [
          { id: 'seat-101-a', label: 'A', x: 40, y: 50, status: SeatStatus.VACANT, public: true },
          { id: 'seat-101-b', label: 'B', x: 120, y: 50, status: SeatStatus.OCCUPIED, public: false },
          { id: 'seat-101-c', label: 'C', x: 80, y: 90, status: SeatStatus.RESERVED, public: true },
        ],
      },
      {
        id: 'room-102',
        label: '102',
        x: 190,
        y: 10,
        w: 160,
        h: 120,
        gender: 'BOYS',
        seats: [
          { id: 'seat-102-a', label: 'A', x: 220, y: 50, status: SeatStatus.VACANT, public: true },
          { id: 'seat-102-b', label: 'B', x: 300, y: 50, status: SeatStatus.VACANT, public: true },
        ],
      },
    ],
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Interactive Blueprint Canvas</Text>
      <Text style={styles.subtitle}>
        Drag or tap rooms & seats to configure floorplan and public marketplace visibility.
      </Text>

      <FloorCanvas floor={sampleFloor} onSeatSelect={(seatId) => setSelectedSeat(seatId)} />

      {selectedSeat && (
        <View style={styles.selectedBox}>
          <Text style={styles.selectedTitle}>Selected Seat: {selectedSeat}</Text>
          {/* TODO: Implement seat status toggle (VACANT/OCCUPIED/RESERVED) and public listing toggle */}
          <TouchableOpacity style={styles.actionBtn}>
            <Text style={styles.actionText}>Toggle Public Listing (Discovery)</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16 },
  title: { fontSize: 20, fontWeight: '700', color: '#F8FAFC', marginTop: 12 },
  subtitle: { fontSize: 13, color: '#94A3B8', marginTop: 4, marginBottom: 16 },
  selectedBox: { backgroundColor: '#1E293B', padding: 16, borderRadius: 10, marginTop: 16, borderWidth: 1, borderColor: '#334155' },
  selectedTitle: { color: '#38BDF8', fontWeight: '600', marginBottom: 12 },
  actionBtn: { backgroundColor: '#0284C7', paddingVertical: 10, borderRadius: 6, alignItems: 'center' },
  actionText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
});
