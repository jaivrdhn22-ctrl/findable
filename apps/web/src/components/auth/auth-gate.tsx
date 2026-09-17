'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';

export function AuthGate({
  children,
  requiredRole,
}: {
  children: React.ReactNode;
  requiredRole?: 'OWNER' | 'TENANT';
}) {
  const router = useRouter();
  const { isHydrated, accessToken, user, fetchSession } = useAuthStore();

  useEffect(() => {
    if (!isHydrated) return;

    async function verify() {
      if (!accessToken) {
        router.replace('/login');
        return;
      }

      const ok = await fetchSession();
      if (!ok) {
        router.replace('/login');
        return;
      }

      const currentUser = useAuthStore.getState().user;
      if (requiredRole && currentUser?.role !== requiredRole) {
        router.replace(currentUser?.role === 'OWNER' ? '/owner/home' : '/tenant/home');
      }
    }

    verify();
  }, [isHydrated, accessToken, requiredRole, router, fetchSession]);

  if (!isHydrated || !accessToken || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading session...</p>
      </div>
    );
  }

  if (requiredRole && user.role !== requiredRole) {
    return null;
  }

  return <>{children}</>;
}
