import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DashboardScreen } from '../screens/owner/DashboardScreen';
import { BlueprintEditorScreen } from '../screens/owner/BlueprintEditorScreen';
import { DigitalTwinEditorScreen } from '../screens/owner/DigitalTwinEditorScreen';
import { TenantListScreen } from '../screens/owner/TenantListScreen';
import { TenantDetailScreen } from '../screens/owner/TenantDetailScreen';
import { JoinRequestsScreen } from '../screens/owner/JoinRequestsScreen';
import { PaymentsScreen } from '../screens/owner/PaymentsScreen';
import { NoticesScreen } from '../screens/owner/NoticesScreen';
import { FeatureTogglesScreen } from '../screens/owner/FeatureTogglesScreen';

const Stack = createNativeStackNavigator();

export const OwnerNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: '#0F172A' },
      headerTintColor: '#F8FAFC',
      headerTitleStyle: { fontWeight: '600' },
    }}
  >
    <Stack.Screen name="OwnerDashboard" component={DashboardScreen} options={{ title: 'Owner Portal' }} />
    <Stack.Screen name="BlueprintEditor" component={BlueprintEditorScreen} options={{ title: 'Blueprint Canvas' }} />
    <Stack.Screen name="DigitalTwinEditor" component={DigitalTwinEditorScreen} options={{ title: '3D Digital Twin' }} />
    <Stack.Screen name="TenantList" component={TenantListScreen} options={{ title: 'Tenants' }} />
    <Stack.Screen name="TenantDetail" component={TenantDetailScreen} options={{ title: 'Tenant Details' }} />
    <Stack.Screen name="JoinRequests" component={JoinRequestsScreen} options={{ title: 'Join Requests' }} />
    <Stack.Screen name="OwnerPayments" component={PaymentsScreen} options={{ title: 'Payments' }} />
    <Stack.Screen name="OwnerNotices" component={NoticesScreen} options={{ title: 'Post Notice' }} />
    <Stack.Screen name="FeatureToggles" component={FeatureTogglesScreen} options={{ title: 'Feature Toggles' }} />
  </Stack.Navigator>
);
