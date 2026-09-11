import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';

export const TenantListScreen = ({ navigation }: any) => {
  const tenants = [
    { id: '1', name: 'Rahul Sharma', phone: '+919876543210', room: '101-A', rentStatus: 'PAID' },
    { id: '2', name: 'Vikas Verma', phone: '+919876543211', room: '101-B', rentStatus: 'DUE' },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tenant Directory</Text>
      <FlatList
        data={tenants}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('TenantDetail', { tenant: item })}
          >
            <View style={styles.row}>
              <View>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.sub}>{item.phone} • Room {item.room}</Text>
              </View>
              <Text style={item.rentStatus === 'PAID' ? styles.paid : styles.due}>
                {item.rentStatus}
              </Text>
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
  name: { fontSize: 16, fontWeight: '600', color: '#F8FAFC' },
  sub: { fontSize: 12, color: '#94A3B8', marginTop: 4 },
  paid: { color: '#22C55E', fontWeight: '700', fontSize: 12 },
  due: { color: '#EF4444', fontWeight: '700', fontSize: 12 },
});
