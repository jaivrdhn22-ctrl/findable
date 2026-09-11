import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';

export const PaymentsScreen = () => {
  const history = [
    { id: '1', month: 'September 2026', amount: 8500, status: 'PAID', date: 'Sep 3, 2026' },
    { id: '2', month: 'August 2026', amount: 8500, status: 'PAID', date: 'Aug 2, 2026' },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Payment History</Text>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <View>
                <Text style={styles.month}>{item.month}</Text>
                <Text style={styles.date}>Paid on {item.date}</Text>
              </View>
              <Text style={styles.amount}>₹{item.amount}</Text>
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
  month: { fontSize: 16, fontWeight: '600', color: '#F8FAFC' },
  date: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  amount: { fontSize: 16, fontWeight: '700', color: '#22C55E' },
});
