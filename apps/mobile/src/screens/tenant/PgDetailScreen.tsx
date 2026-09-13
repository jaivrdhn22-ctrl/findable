import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { FloorCanvas } from '../../components/blueprint/FloorCanvas';
import { BlueprintFloor, SeatStatus } from '@findable/shared-types';

export const PgDetailScreen = ({ route }: any) => {
  const { pg } = route.params || {
    pg: { pgName: 'Sunshine PG for Men', address: 'HSR Layout Sector 1', rent: '₹9,500/mo' },
  };

  const publicFloorView: BlueprintFloor = {
    floor_id: 'public-f1',
    label: '1st Floor Public View',
    floor_number: 1,
    rooms: [
      {
        id: 'room-101',
        label: '101',
        floorId: 'public-f1',
        x: 20,
        y: 20,
        w: 160,
        h: 120,
        seats: [
          { id: 'seat-101-a', label: 'A', x: 50, y: 60, status: SeatStatus.VACANT, public: true },
          { id: 'seat-101-b', label: 'B', x: 130, y: 60, status: SeatStatus.OCCUPIED, public: false },
        ],
      },
    ],
  };

  const handleSeatSelect = (seatId: string) => {
    Alert.alert('Reserve Seat', `Do you want to request join code for ${seatId}?`);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{pg.pgName}</Text>
      <Text style={styles.address}>{pg.address}</Text>

      <Text style={styles.sectionHeader}>Vacant Seat Interactive Map</Text>
      <FloorCanvas floor={publicFloorView} onSeatSelect={handleSeatSelect} />

      <TouchableOpacity style={styles.btn}>
        <Text style={styles.btnText}>Apply With Join Code</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16 },
  title: { fontSize: 22, fontWeight: '700', color: '#F8FAFC', marginTop: 12 },
  address: { fontSize: 13, color: '#94A3B8', marginTop: 4, marginBottom: 16 },
  sectionHeader: { fontSize: 16, fontWeight: '700', color: '#38BDF8', marginTop: 8 },
  btn: { backgroundColor: '#0284C7', paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginVertical: 20 },
  btnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});
