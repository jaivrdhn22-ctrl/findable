import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuthStore } from '../state/useAuthStore';
import { UserRole } from '@findable/shared-types';
import { AuthNavigator } from './AuthNavigator';
import { OwnerNavigator } from './OwnerNavigator';
import { TenantNavigator } from './TenantNavigator';

export const RootNavigator = () => {
  const { isAuthenticated, activeRole } = useAuthStore();

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <AuthNavigator />
      ) : activeRole === UserRole.OWNER ? (
        <OwnerNavigator />
      ) : (
        <TenantNavigator />
      )}
    </NavigationContainer>
  );
};
