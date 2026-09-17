'use client';

import { FormEvent, Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { UserRole } from '@findable/shared-types';
import { authApi } from '@/lib/api';
import { getDashboardPath, useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const phone = searchParams.get('phone') || '';
  const role = (searchParams.get('role') as UserRole) || UserRole.OWNER;
  const setTokens = useAuthStore((s) => s.setTokens);

  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!phone) {
      setError('Phone number is missing. Please start again.');
      return;
    }

    setError(null);
    setLoading(true);

    const response = await authApi.verifyOtp({ phone, otpCode });

    setLoading(false);

    if (!response.success || !response.data) {
      setError(response.error || 'Invalid OTP');
      return;
    }

    setTokens(response.data.accessToken, response.data.refreshToken, response.data.user);
    router.replace(getDashboardPath(response.data.user.role));
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Verify OTP</CardTitle>
        <CardDescription>
          Enter the 6-digit code sent to {phone || 'your phone'}.
          {process.env.NODE_ENV === 'development' && (
            <span className="mt-1 block text-xs">Check the API server logs for the dev OTP.</span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="otp" className="text-sm font-medium">
              One-time code
            </label>
            <Input
              id="otp"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="123456"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              required
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Verifying...' : 'Verify & sign in'}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          <Link href={`/login?role=${role}`} className="hover:text-foreground">
            Use a different number
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function VerifyOtpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <Suspense fallback={<p className="text-muted-foreground">Loading...</p>}>
        <VerifyOtpForm />
      </Suspense>
    </main>
  );
}
