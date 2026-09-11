import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAuthStore } from '../../state/useAuthStore';
import { UserRole } from '@findable/shared-types';

export const DashboardScreen = ({ navigation }: any) => {
  const { user, switchRole, logout } = useAuthStore();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Owner Dashboard</Text>
        <Text style={styles.subhead}>Property Overview & Management</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Occupancy Overview</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>42</Text>
            <Text style={styles.statLabel}>Total Seats</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValGreen}>35</Text>
            <Text style={styles.statLabel}>Occupied</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValAmber}>7</Text>
            <Text style={styles.statLabel}>Vacant</Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.menuGrid}>
        <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.navigate('BlueprintEditor')}>
          <Text style={styles.btnText}>Blueprint Editor</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.navigate('TenantList')}>
          <Text style={styles.btnText}>Tenants Directory</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.navigate('JoinRequests')}>
          <Text style={styles.btnText}>Join Requests</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.navigate('OwnerPayments')}>
          <Text style={styles.btnText}>Billing & Payments</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.navigate('OwnerNotices')}>
          <Text style={styles.btnText}>Post Notices</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.navigate('FeatureToggles')}>
          <Text style={styles.btnText}>Feature Toggles</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.roleSwitchBox}>
        <Text style={styles.roleText}>Role: OWNER</Text>
        <TouchableOpacity style={styles.switchBtn} onPress={() => switchRole(UserRole.TENANT)}>
          <Text style={styles.switchText}>Switch to Tenant View</Text>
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
  subhead: { fontSize: 14, color: '#94A3B8', marginTop: 4 },
  card: { backgroundColor: '#1E293B', padding: 16, borderRadius: 12, marginBottom: 24, borderWidth: 1, borderColor: '#334155' },
  cardTitle: { color: '#CBD5E1', fontSize: 14, fontWeight: '600', marginBottom: 12 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statBox: { alignItems: 'center' },
  statVal: { fontSize: 22, fontWeight: '700', color: '#F8FAFC' },
  statValGreen: { fontSize: 22, fontWeight: '700', color: '#22C55E' },
  statValAmber: { fontSize: 22, fontWeight: '700', color: '#F59E0B' },
  statLabel: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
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
