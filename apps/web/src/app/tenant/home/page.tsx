'use client';

import { AuthGate } from '@/components/auth/auth-gate';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth-store';

function TenantHomeContent() {
  const session = useAuthStore((s) => s.session);
  const logout = useAuthStore((s) => s.logout);

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Tenant Home</h1>
            <p className="text-muted-foreground">
              Your PG stay overview. Join flow arrives in Phase 3.
            </p>
          </div>
          <Button variant="outline" onClick={() => logout()}>
            Sign out
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your membership</CardTitle>
            <CardDescription>Active PG memberships</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{session?.activeMembershipCount ?? 0}</p>
            {session?.activeMembershipCount === 0 && (
              <p className="mt-2 text-sm text-muted-foreground">
                You are not assigned to a PG yet. Use a join code when Phase 3 is complete.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

export default function TenantHomePage() {
  return (
    <AuthGate requiredRole="TENANT">
      <TenantHomeContent />
    </AuthGate>
  );
}
