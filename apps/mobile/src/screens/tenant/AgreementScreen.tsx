import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export const AgreementScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lease Agreement</Text>

      <View style={styles.card}>
        <Text style={styles.status}>Status: Signed & Verified</Text>
        <Text style={styles.info}>Valid from Jan 1, 2026 to Dec 31, 2026</Text>
        <Text style={styles.info}>Lock-in Period: 6 Months</Text>
        <Text style={styles.info}>Notice Period: 1 Month</Text>

        <TouchableOpacity style={styles.btn}>
          <Text style={styles.btnText}>Download PDF Document</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16 },
  title: { fontSize: 20, fontWeight: '700', color: '#F8FAFC', marginVertical: 12 },
  card: { backgroundColor: '#1E293B', padding: 16, borderRadius: 10, borderWidth: 1, borderColor: '#334155' },
  status: { color: '#22C55E', fontWeight: '700', fontSize: 16, marginBottom: 12 },
  info: { color: '#CBD5E1', fontSize: 14, marginBottom: 8 },
  btn: { backgroundColor: '#0284C7', paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginTop: 16 },
  btnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
});
