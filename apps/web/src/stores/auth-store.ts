'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthSession, AuthUser, UserRole } from '@findable/shared-types';
import { authApi, configureApiClient } from '@/lib/api';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  session: AuthSession | null;
  isHydrated: boolean;
  setHydrated: (value: boolean) => void;
  setTokens: (accessToken: string, refreshToken: string, user: AuthUser) => void;
  clearAuth: () => void;
  fetchSession: () => Promise<boolean>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      session: null,
      isHydrated: false,
      setHydrated: (value) => set({ isHydrated: value }),
      setTokens: (accessToken, refreshToken, user) => {
        set({ accessToken, refreshToken, user, session: null });
      },
      clearAuth: () => {
        set({ accessToken: null, refreshToken: null, user: null, session: null });
      },
      fetchSession: async () => {
        const response = await authApi.getMe();
        if (!response.success || !response.data) {
          get().clearAuth();
          return false;
        }
        set({
          session: response.data,
          user: {
            id: response.data.id,
            phone: response.data.phone,
            name: response.data.name,
            role: response.data.role,
          },
        });
        return true;
      },
      logout: async () => {
        const { refreshToken } = get();
        if (refreshToken) {
          await authApi.logout(refreshToken);
        }
        get().clearAuth();
      },
    }),
    {
      name: 'findable-auth',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);

configureApiClient({
  getAccessToken: () => useAuthStore.getState().accessToken,
  onUnauthorized: () => useAuthStore.getState().clearAuth(),
});

export function getDashboardPath(role: UserRole): string {
  return role === UserRole.OWNER ? '/owner/home' : '/tenant/home';
}
