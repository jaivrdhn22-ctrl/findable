import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';

export const DiscoverPgsScreen = ({ navigation }: any) => {
  const marketplaceListings = [
    {
      id: 'list-1',
      pgName: 'Sunshine PG for Men',
      address: 'HSR Layout Sector 1, Bengaluru',
      rent: '₹9,500/mo',
      gender: 'BOYS',
      amenities: ['AC', 'WiFi', '3 Meals'],
    },
    {
      id: 'list-2',
      pgName: 'Greenwood Luxury Stays',
      address: 'Koramangala 4th Block, Bengaluru',
      rent: '₹12,000/mo',
      gender: 'CO_ED',
      amenities: ['AC', 'Gym', 'Laundry'],
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Discover Vacant PG Seats</Text>
      <FlatList
        data={marketplaceListings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('PgDetail', { pg: item })}
          >
            <View style={styles.row}>
              <View>
                <Text style={styles.name}>{item.pgName}</Text>
                <Text style={styles.address}>{item.address}</Text>
                <Text style={styles.tag}>{item.gender} • {item.amenities.join(', ')}</Text>
              </View>
              <Text style={styles.rent}>{item.rent}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16 },
  title: { fontSize: 20, fontWeight: '700', color: '#F8FAFC', marginVertical: 12 },
  card: { backgroundColor: '#1E293B', padding: 16, borderRadius: 10, marginBottom: 12, borderWidth: 1, borderColor: '#334155' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '700', color: '#F8FAFC' },
  address: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  tag: { fontSize: 12, color: '#38BDF8', marginTop: 6, fontWeight: '500' },
  rent: { fontSize: 16, fontWeight: '700', color: '#22C55E' },
});
