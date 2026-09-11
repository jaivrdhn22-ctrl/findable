import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';

export const JoinRequestsScreen = () => {
  const [requests, setRequests] = useState([
    { id: 'req-1', tenantName: 'Alex Smith', phone: '+919811122233', seat: 'Room 101 - Seat A', code: 'JOIN89' },
  ]);

  const handleReview = (id: string, approve: boolean) => {
    // TODO: Call API /membership/review-request
    Alert.alert('Join Request Reviewed', `Request has been ${approve ? 'approved' : 'rejected'}.`);
    setRequests(requests.filter((r) => r.id !== id));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pending Join Requests</Text>
      <FlatList
        data={requests}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.tenantName}</Text>
            <Text style={styles.sub}>{item.phone} • {item.seat}</Text>
            <Text style={styles.code}>Join Code Used: {item.code}</Text>

            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.approveBtn} onPress={() => handleReview(item.id, true)}>
                <Text style={styles.btnText}>Approve</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.rejectBtn} onPress={() => handleReview(item.id, false)}>
                <Text style={styles.btnText}>Reject</Text>
              </TouchableOpacity>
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
  name: { fontSize: 16, fontWeight: '600', color: '#F8FAFC' },
  sub: { fontSize: 13, color: '#94A3B8', marginTop: 4 },
  code: { fontSize: 12, color: '#38BDF8', marginTop: 4, fontWeight: '500' },
  btnRow: { flexDirection: 'row', marginTop: 14, justifyContent: 'space-between' },
  approveBtn: { flex: 1, backgroundColor: '#16A34A', paddingVertical: 10, borderRadius: 6, alignItems: 'center', marginRight: 6 },
  rejectBtn: { flex: 1, backgroundColor: '#DC2626', paddingVertical: 10, borderRadius: 6, alignItems: 'center', marginLeft: 6 },
  btnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
});
