import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';

export const NoticesScreen = () => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const handlePostNotice = () => {
    if (!title || !body) {
      Alert.alert('Missing Fields', 'Please enter notice title and body content.');
      return;
    }
    // TODO: Call API /notices
    Alert.alert('Notice Broadcasted', 'Notice has been published to all PG residents.');
    setTitle('');
    setBody('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Post PG Notice</Text>

      <Text style={styles.label}>Notice Title</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Water Tank Maintenance"
        placeholderTextColor="#64748B"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Notice Content</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Provide notice details for residents..."
        placeholderTextColor="#64748B"
        multiline
        numberOfLines={4}
        value={body}
        onChangeText={setBody}
      />

      <TouchableOpacity style={styles.btn} onPress={handlePostNotice}>
        <Text style={styles.btnText}>Broadcast Notice</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#F8FAFC', marginVertical: 12 },
  label: { color: '#CBD5E1', fontSize: 14, marginBottom: 6, marginTop: 10 },
  input: { backgroundColor: '#1E293B', borderRadius: 8, padding: 12, color: '#F8FAFC', borderWidth: 1, borderColor: '#334155' },
  multiline: { height: 100, textAlignVertical: 'top' },
  btn: { backgroundColor: '#0284C7', paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginTop: 24 },
  btnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});
