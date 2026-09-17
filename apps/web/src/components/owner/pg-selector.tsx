'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { pgApi } from '@/lib/api';
import { usePgStore } from '@/stores/pg-store';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function PgSelector() {
  const router = useRouter();
  const { activePgId, setActivePgId, setPgs, getActivePg } = usePgStore();

  const { data, isLoading } = useQuery({
    queryKey: ['owner-pgs'],
    queryFn: () => pgApi.list(),
  });

  useEffect(() => {
    if (data?.success && data.data) {
      setPgs(data.data);
      if (!activePgId && data.data.length === 1) {
        setActivePgId(data.data[0].id);
      }
    }
  }, [data, activePgId, setActivePgId, setPgs]);

  const activePg = getActivePg();

  if (isLoading) {
    return <span className="text-sm text-muted-foreground">Loading PGs...</span>;
  }

  const pgs = data?.success ? data.data ?? [] : [];

  if (pgs.length === 0) {
    return (
      <Link href="/owner/pg/new">
        <Button size="sm">Create PG</Button>
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="pg-select" className="text-sm text-muted-foreground">
        Current PG
      </label>
      <select
        id="pg-select"
        value={activePgId ?? ''}
        onChange={(e) => {
          const value = e.target.value;
          setActivePgId(value || null);
          router.refresh();
        }}
        className="h-9 min-w-[180px] rounded-md border border-input bg-background px-3 text-sm"
      >
        <option value="" disabled>
          Select PG
        </option>
        {pgs.map((pg) => (
          <option key={pg.id} value={pg.id}>
            {pg.name}
          </option>
        ))}
      </select>
      {!activePg && (
        <Link href="/owner/select-pg" className="text-sm text-primary hover:underline">
          Choose
        </Link>
      )}
    </div>
  );
}
