import { create } from 'zustand';
import { UserRole } from '@findable/shared-types';

export interface UserSession {
  id: string;
  phone: string;
  name?: string;
  role: UserRole;
  accessToken: string;
}

interface AuthState {
  user: UserSession | null;
  isAuthenticated: boolean;
  activeRole: UserRole;
  setAuth: (user: UserSession) => void;
  switchRole: (role: UserRole) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  activeRole: UserRole.TENANT,
  setAuth: (user) =>
    set({
      user,
      isAuthenticated: true,
      activeRole: user.role,
    }),
  switchRole: (role) => set({ activeRole: role }),
  logout: () =>
    set({
      user: null,
      isAuthenticated: false,
      activeRole: UserRole.TENANT,
    }),
}));
