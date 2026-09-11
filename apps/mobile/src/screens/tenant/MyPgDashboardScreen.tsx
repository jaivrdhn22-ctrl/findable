import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAuthStore } from '../../state/useAuthStore';
import { UserRole } from '@findable/shared-types';

export const MyPgDashboardScreen = ({ navigation }: any) => {
  const { switchRole, logout } = useAuthStore();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>My Resident Portal</Text>
        <Text style={styles.subhead}>Sunshine PG for Men • Room 101 (Seat A)</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Current Rent Status</Text>
        <View style={styles.row}>
          <View>
            <Text style={styles.amount}>₹8,500</Text>
            <Text style={styles.due}>Due Date: Oct 5, 2026</Text>
          </View>
          <TouchableOpacity style={styles.payBtn} onPress={() => navigation.navigate('TenantPayments')}>
            <Text style={styles.payText}>Pay Rent</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Resident Services</Text>
      <View style={styles.menuGrid}>
        <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.navigate('TenantPayments')}>
          <Text style={styles.btnText}>Payments History</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.navigate('TenantAgreement')}>
          <Text style={styles.btnText}>Lease Agreement</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.navigate('TenantNotices')}>
          <Text style={styles.btnText}>PG Bulletins</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.navigate('DiscoverPgs')}>
          <Text style={styles.btnText}>Find Other PGs</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.roleSwitchBox}>
        <Text style={styles.roleText}>Role: TENANT</Text>
        <TouchableOpacity style={styles.switchBtn} onPress={() => switchRole(UserRole.OWNER)}>
          <Text style={styles.switchText}>Switch to Owner View</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16 },
  header: { marginTop: 40, marginBottom: 20 },
  welcome: { fontSize: 24, fontWeight: '700', color: '#F8FAFC' },
  subhead: { fontSize: 13, color: '#38BDF8', marginTop: 4 },
  card: { backgroundColor: '#1E293B', padding: 16, borderRadius: 12, marginBottom: 24, borderWidth: 1, borderColor: '#334155' },
  cardTitle: { color: '#CBD5E1', fontSize: 13, fontWeight: '600', marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amount: { fontSize: 24, fontWeight: '800', color: '#F8FAFC' },
  due: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  payBtn: { backgroundColor: '#16A34A', paddingVertical: 10, paddingHorizontal: 18, borderRadius: 8 },
  payText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#F8FAFC', marginBottom: 12 },
  menuGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  menuBtn: { width: '48%', backgroundColor: '#1E293B', paddingVertical: 18, borderRadius: 10, marginBottom: 12, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  btnText: { color: '#38BDF8', fontWeight: '600', fontSize: 14 },
  roleSwitchBox: { marginTop: 24, padding: 16, backgroundColor: '#1E293B', borderRadius: 12, alignItems: 'center' },
  roleText: { color: '#94A3B8', fontSize: 12, marginBottom: 8 },
  switchBtn: { paddingVertical: 8, paddingHorizontal: 16, backgroundColor: '#0284C7', borderRadius: 6, marginBottom: 8 },
  switchText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  logoutBtn: { paddingVertical: 6 },
  logoutText: { color: '#EF4444', fontSize: 12 },
});
