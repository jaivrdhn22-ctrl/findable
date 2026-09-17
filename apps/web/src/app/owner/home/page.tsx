'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { pgApi } from '@/lib/api';
import { useActivePg } from '@/hooks/use-active-pg';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PgSceneView } from '@/components/scene/pg-scene-view';

function SceneEmptyMessage() {
  return (
    <div className="flex h-48 items-center justify-center rounded-lg bg-secondary/30 text-sm text-muted-foreground">
      Select a PG to view it in 3D.
    </div>
  );
}

export default function OwnerHomePage() {
  const { activePgId, activePg } = useActivePg();

  const { data } = useQuery({
    queryKey: ['pg-detail', activePgId],
    queryFn: () => pgApi.get(activePgId!),
    enabled: !!activePgId,
  });

  const pg = data?.success ? data.data : activePg;
  const summary = pg?.summary;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">{pg?.name ?? 'Your PG'}</h1>
          <p className="text-muted-foreground">{pg?.address}</p>
        </div>
        <Link href="/owner/pg/profile">
          <Button variant="outline">PG settings</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>3D Property View</CardTitle>
          <CardDescription>
            Interactive procedural view generated from your saved floor plan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activePgId ? <PgSceneView pgId={activePgId} /> : <SceneEmptyMessage />}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Floors</CardDescription>
            <CardTitle className="text-3xl">{summary?.floorCount ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Rooms</CardDescription>
            <CardTitle className="text-3xl">{summary?.roomCount ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Vacant beds</CardDescription>
            <CardTitle className="text-3xl text-green-400">{summary?.vacantBeds ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Occupied beds</CardDescription>
            <CardTitle className="text-3xl text-red-400">{summary?.occupiedBeds ?? 0}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/owner/pg/structure">
          <Button>Manage structure</Button>
        </Link>
        <Link href="/owner/pg/layout">
          <Button variant="secondary">Edit layout</Button>
        </Link>
      </div>
    </div>
  );
}
