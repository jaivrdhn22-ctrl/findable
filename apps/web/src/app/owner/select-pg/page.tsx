'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { pgApi } from '@/lib/api';
import { usePgStore } from '@/stores/pg-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function SelectPgPage() {
  const router = useRouter();
  const setActivePgId = usePgStore((s) => s.setActivePgId);
  const setPgs = usePgStore((s) => s.setPgs);

  const { data, isLoading, error } = useQuery({
    queryKey: ['owner-pgs'],
    queryFn: () => pgApi.list(),
  });

  const pgs = data?.success ? data.data ?? [] : [];

  function selectPg(pgId: string) {
    setActivePgId(pgId);
    if (data?.success && data.data) setPgs(data.data);
    router.push('/owner/home');
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Select a PG</h1>
        <p className="text-muted-foreground">Choose which property you want to manage.</p>
      </div>

      {isLoading && <p className="text-muted-foreground">Loading your properties...</p>}
      {error && <p className="text-destructive">Failed to load properties.</p>}

      {!isLoading && pgs.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>No PGs yet</CardTitle>
            <CardDescription>Create your first PG to get started.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/owner/pg/new">
              <Button>Create PG</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3">
        {pgs.map((pg) => (
          <button
            key={pg.id}
            type="button"
            onClick={() => selectPg(pg.id)}
            className="rounded-lg border border-border p-4 text-left transition-colors hover:bg-secondary/50"
          >
            <p className="font-semibold">{pg.name}</p>
            <p className="text-sm text-muted-foreground">{pg.address}</p>
            {pg.summary && (
              <p className="mt-2 text-xs text-muted-foreground">
                {pg.summary.floorCount} floors · {pg.summary.bedCount} beds · {pg.summary.vacantBeds} vacant
              </p>
            )}
          </button>
        ))}
      </div>

      <Link href="/owner/pg/new">
        <Button variant="outline">+ Add new PG</Button>
      </Link>
    </div>
  );
}
