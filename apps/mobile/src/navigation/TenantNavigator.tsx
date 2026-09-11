import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MyPgDashboardScreen } from '../screens/tenant/MyPgDashboardScreen';
import { PaymentsScreen } from '../screens/tenant/PaymentsScreen';
import { AgreementScreen } from '../screens/tenant/AgreementScreen';
import { NoticesScreen } from '../screens/tenant/NoticesScreen';
import { DiscoverPgsScreen } from '../screens/tenant/DiscoverPgsScreen';
import { PgDetailScreen } from '../screens/tenant/PgDetailScreen';

const Stack = createNativeStackNavigator();

export const TenantNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: '#0F172A' },
      headerTintColor: '#F8FAFC',
      headerTitleStyle: { fontWeight: '600' },
    }}
  >
    <Stack.Screen name="TenantDashboard" component={MyPgDashboardScreen} options={{ title: 'My PG' }} />
    <Stack.Screen name="TenantPayments" component={PaymentsScreen} options={{ title: 'Rent & Payments' }} />
    <Stack.Screen name="TenantAgreement" component={AgreementScreen} options={{ title: 'Agreement' }} />
    <Stack.Screen name="TenantNotices" component={NoticesScreen} options={{ title: 'Bulletins' }} />
    <Stack.Screen name="DiscoverPgs" component={DiscoverPgsScreen} options={{ title: 'Find PGs' }} />
    <Stack.Screen name="PgDetail" component={PgDetailScreen} options={{ title: 'PG Blueprint View' }} />
  </Stack.Navigator>
);
