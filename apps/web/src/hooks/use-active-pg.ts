'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { usePgStore } from '@/stores/pg-store';

export function useActivePg() {
  const router = useRouter();
  const activePgId = usePgStore((s) => s.activePgId);
  const getActivePg = usePgStore((s) => s.getActivePg);

  useEffect(() => {
    if (!activePgId) {
      router.replace('/owner/select-pg');
    }
  }, [activePgId, router]);

  return { activePgId, activePg: getActivePg() };
}
