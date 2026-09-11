import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, ScrollView, TouchableOpacity, Alert } from 'react-native';

export const FeatureTogglesScreen = () => {
  const [toggles, setToggles] = useState({
    enableNotices: true,
    enableUtilityBilling: true,
    enablePublicDiscovery: true,
    enableOnlinePayments: false,
    autoApproveJoinRequests: false,
  });

  const toggleFeature = (key: keyof typeof toggles) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    // TODO: Update featureConfig JSON via API PUT /pgs/:id
    Alert.alert('Configuration Saved', 'Per-PG feature toggle rules updated successfully.');
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>PG Feature Controls</Text>
      <Text style={styles.subtitle}>
        Enable or disable core subsystems and public marketplace discovery rules for your property.
      </Text>

      <View style={styles.card}>
        <View style={styles.toggleRow}>
          <View style={styles.toggleText}>
            <Text style={styles.toggleTitle}>Public Marketplace Discovery</Text>
            <Text style={styles.toggleDesc}>Show vacant seats on public discovery map</Text>
          </View>
          <Switch
            value={toggles.enablePublicDiscovery}
            onValueChange={() => toggleFeature('enablePublicDiscovery')}
            trackColor={{ false: '#334155', true: '#0284C7' }}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleText}>
            <Text style={styles.toggleTitle}>Broadcast Notices</Text>
            <Text style={styles.toggleDesc}>Enable digital bulletin board for residents</Text>
          </View>
          <Switch
            value={toggles.enableNotices}
            onValueChange={() => toggleFeature('enableNotices')}
            trackColor={{ false: '#334155', true: '#0284C7' }}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleText}>
            <Text style={styles.toggleTitle}>Utility Billing Split</Text>
            <Text style={styles.toggleDesc}>Allow meter-based utility splitting</Text>
          </View>
          <Switch
            value={toggles.enableUtilityBilling}
            onValueChange={() => toggleFeature('enableUtilityBilling')}
            trackColor={{ false: '#334155', true: '#0284C7' }}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleText}>
            <Text style={styles.toggleTitle}>Auto Approve Join Codes</Text>
            <Text style={styles.toggleDesc}>Automatically approve valid join code requests</Text>
          </View>
          <Switch
            value={toggles.autoApproveJoinRequests}
            onValueChange={() => toggleFeature('autoApproveJoinRequests')}
            trackColor={{ false: '#334155', true: '#0284C7' }}
          />
        </View>
      </View>

      <TouchableOpacity style={styles.btn} onPress={handleSave}>
        <Text style={styles.btnText}>Save Feature Config</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16 },
  title: { fontSize: 20, fontWeight: '700', color: '#F8FAFC', marginTop: 12 },
  subtitle: { fontSize: 13, color: '#94A3B8', marginTop: 4, marginBottom: 20 },
  card: { backgroundColor: '#1E293B', borderRadius: 12, paddingHorizontal: 16, borderWidth: 1, borderColor: '#334155' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#334155' },
  toggleText: { flex: 1, paddingRight: 12 },
  toggleTitle: { color: '#F8FAFC', fontSize: 15, fontWeight: '600' },
  toggleDesc: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
  btn: { backgroundColor: '#0284C7', paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginVertical: 24 },
  btnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});
