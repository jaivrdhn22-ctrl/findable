import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export const TenantDetailScreen = ({ route }: any) => {
  const { tenant } = route.params || { tenant: { name: 'Rahul Sharma', phone: '+919876543210', room: '101-A' } };

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{tenant.name}</Text>
      <Text style={styles.phone}>{tenant.phone}</Text>

      <View style={styles.infoCard}>
        <Text style={styles.label}>Assigned Room & Seat</Text>
        <Text style={styles.val}>Room {tenant.room}</Text>

        <Text style={styles.label}>Agreement Status</Text>
        <Text style={styles.val}>Signed (Valid till Dec 2026)</Text>

        <Text style={styles.label}>Monthly Rent</Text>
        <Text style={styles.val}>₹8,500 / month</Text>
      </View>

      <TouchableOpacity style={styles.btn}>
        <Text style={styles.btnText}>Send Rent Reminder</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16 },
  name: { fontSize: 24, fontWeight: '700', color: '#F8FAFC', marginTop: 12 },
  phone: { fontSize: 14, color: '#38BDF8', marginTop: 4, marginBottom: 20 },
  infoCard: { backgroundColor: '#1E293B', padding: 16, borderRadius: 10, borderWidth: 1, borderColor: '#334155', marginBottom: 20 },
  label: { color: '#94A3B8', fontSize: 12, marginTop: 8 },
  val: { color: '#F8FAFC', fontSize: 15, fontWeight: '600', marginTop: 2 },
  btn: { backgroundColor: '#0284C7', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
});
