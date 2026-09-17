'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { pgApi } from '@/lib/api';
import { useActivePg } from '@/hooks/use-active-pg';
import { StructureTree } from '@/components/structure/structure-tree';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function StructurePage() {
  const { activePgId } = useActivePg();
  const queryClient = useQueryClient();
  const [floorLabel, setFloorLabel] = useState('');
  const [floorNumber, setFloorNumber] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['pg-floors', activePgId],
    queryFn: () => pgApi.getFloors(activePgId!),
    enabled: !!activePgId,
  });

  const floors = (data?.success ? data.data : []) as any[];

  async function addFloor() {
    setError(null);
    const res = await pgApi.createFloor(activePgId!, {
      floorNumber,
      label: floorLabel || `Floor ${floorNumber}`,
    });
    if (!res.success) {
      setError(res.error || 'Failed to add floor');
      return;
    }
    setFloorLabel('');
    setFloorNumber((n) => n + 1);
    refetch();
    queryClient.invalidateQueries({ queryKey: ['owner-pgs'] });
  }

  const treeFloors = floors.map((floor) => ({
    id: floor.id,
    label: floor.label,
    floorNumber: floor.floorNumber,
    summary: floor.summary,
    rooms: (floor.rooms ?? []).map((room: any) => ({
      id: room.id,
      roomNumber: room.roomNumber,
      beds: (room.seats ?? []).map((seat: any) => ({
        id: seat.id,
        label: seat.label,
        status: seat.status,
      })),
    })),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Structure</h1>
        <p className="text-muted-foreground">Floors → Rooms → Beds hierarchy for your PG.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Add floor</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Input placeholder="Floor label" value={floorLabel} onChange={(e) => setFloorLabel(e.target.value)} className="max-w-xs" />
          <Input type="number" value={floorNumber} onChange={(e) => setFloorNumber(Number(e.target.value))} className="max-w-[100px]" />
          <Button onClick={addFloor}>Add floor</Button>
          {error && <p className="w-full text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>

      {isLoading ? (
        <p className="text-muted-foreground">Loading structure...</p>
      ) : (
        <StructureTree floors={treeFloors} />
      )}

      <p className="text-sm text-muted-foreground">
        Use the PG creation wizard for bulk setup, or add floors here and manage rooms/beds via API.
      </p>
    </div>
  );
}
