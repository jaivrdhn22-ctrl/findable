import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';

export const NoticesScreen = () => {
  const notices = [
    {
      id: '1',
      title: 'Water Tank Maintenance',
      body: 'Water supply will be undergoing routine tank cleaning this Sunday from 9 AM to 1 PM.',
      date: 'Oct 8, 2026',
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>PG Digital Bulletin</Text>
      <FlatList
        data={notices}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.noticeTitle}>{item.title}</Text>
            <Text style={styles.date}>{item.date}</Text>
            <Text style={styles.body}>{item.body}</Text>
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
  noticeTitle: { fontSize: 16, fontWeight: '700', color: '#38BDF8' },
  date: { fontSize: 11, color: '#94A3B8', marginVertical: 4 },
  body: { fontSize: 14, color: '#CBD5E1', lineHeight: 20 },
});
