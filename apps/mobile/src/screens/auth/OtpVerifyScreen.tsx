import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { ApiClient } from '../../api/client';
import { useAuthStore } from '../../state/useAuthStore';
import { UserRole } from '@findable/shared-types';

export const OtpVerifyScreen = ({ route }: any) => {
  const { phone } = route.params || { phone: '' };
  const [otpCode, setOtpCode] = useState('123456');
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleVerify = async () => {
    const response = await ApiClient.verifyOtp(phone, otpCode);
    if (response.success && response.data) {
      const { user, accessToken } = response.data;
      ApiClient.setAuthToken(accessToken);
      setAuth({
        id: user.id,
        phone: user.phone,
        name: user.name,
        role: user.role as UserRole,
        accessToken,
      });
    } else {
      Alert.alert('Verification Failed', response.error || 'Invalid OTP');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify Phone</Text>
      <Text style={styles.subtitle}>Enter the 6-digit OTP code sent to {phone}</Text>

      <TextInput
        style={styles.input}
        placeholder="123456"
        placeholderTextColor="#64748B"
        keyboardType="number-pad"
        maxLength={6}
        value={otpCode}
        onChangeText={setOtpCode}
      />

      <TouchableOpacity style={styles.button} onPress={handleVerify}>
        <Text style={styles.buttonText}>Verify & Continue</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F8FAFC',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 32,
    marginTop: 6,
  },
  input: {
    backgroundColor: '#1E293B',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#F8FAFC',
    fontSize: 20,
    letterSpacing: 4,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#0284C7',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
