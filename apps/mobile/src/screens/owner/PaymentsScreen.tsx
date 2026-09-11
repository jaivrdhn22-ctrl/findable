import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';

export const PaymentsScreen = () => {
  const payments = [
    { id: 'p1', tenant: 'Rahul Sharma', amount: 8500, type: 'RENT', status: 'PAID', date: 'Oct 1, 2026' },
    { id: 'p2', tenant: 'Vikas Verma', amount: 8500, type: 'RENT', status: 'OVERDUE', date: 'Oct 5, 2026' },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Payments & Invoices</Text>
      <FlatList
        data={payments}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <View>
                <Text style={styles.tenant}>{item.tenant}</Text>
                <Text style={styles.type}>{item.type} • Due {item.date}</Text>
              </View>
              <View style={styles.right}>
                <Text style={styles.amount}>₹{item.amount}</Text>
                <Text style={item.status === 'PAID' ? styles.paid : styles.overdue}>{item.status}</Text>
              </View>
            </View>
          </View>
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
  tenant: { fontSize: 16, fontWeight: '600', color: '#F8FAFC' },
  type: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  right: { alignItems: 'flex-end' },
  amount: { fontSize: 16, fontWeight: '700', color: '#F8FAFC' },
  paid: { color: '#22C55E', fontWeight: '700', fontSize: 11, marginTop: 2 },
  overdue: { color: '#EF4444', fontWeight: '700', fontSize: 11, marginTop: 2 },
});
