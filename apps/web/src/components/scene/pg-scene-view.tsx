'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { SceneGraph, SceneSelection } from '@findable/pg-scene';
import { pgApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { SceneEmpty, SceneError, SceneLoading } from './scene-loading';
import { SceneSelectionPanel } from './scene-selection-panel';

const SceneCanvas = dynamic(() => import('./scene-canvas').then((m) => m.SceneCanvas), {
  ssr: false,
  loading: () => <SceneLoading />,
});

interface PgSceneViewProps {
  pgId: string;
}

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return isMobile;
}

function MobileFallback({ graph }: { graph: SceneGraph }) {
  return (
    <div className="space-y-3 rounded-lg border border-border bg-secondary/20 p-4">
      <p className="text-sm text-muted-foreground">
        3D view is simplified on small screens. Select a floor to browse rooms and beds.
      </p>
      {graph.floors.map((floor) => {
        const rooms = graph.nodes.filter((n) => n.entityType === 'ROOM' && n.parentId === floor.id);
        return (
          <div key={floor.id} className="rounded-md border border-border/60 p-3">
            <p className="font-medium">{floor.label}</p>
            <ul className="mt-2 space-y-2 text-sm">
              {rooms.map((room) => {
                const beds = graph.nodes.filter((n) => n.entityType === 'SEAT' && n.parentId === room.id);
                const vacant = beds.filter((b) => b.visualState?.occupancy === 'VACANT').length;
                return (
                  <li key={room.id} className="flex justify-between gap-2 text-muted-foreground">
                    <span>Room {room.label}</span>
                    <span>
                      {beds.length} beds · {vacant} vacant
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function PgSceneView({ pgId }: PgSceneViewProps) {
  const [activeFloorIndex, setActiveFloorIndex] = useState<number | null>(null);
  const [selection, setSelection] = useState<SceneSelection | null>(null);
  const [hover, setHover] = useState<SceneSelection | null>(null);
  const isMobile = useIsMobileViewport();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['pg-scene-graph', pgId],
    queryFn: () => pgApi.getSceneGraph(pgId),
    enabled: !!pgId,
  });

  const graph = data?.success ? data.data : null;

  const floorTabs = useMemo(() => {
    if (!graph) return [];
    return graph.floors.map((floor, index) => ({
      index,
      id: floor.entityId,
      label: floor.label ?? `Floor ${index + 1}`,
    }));
  }, [graph]);

  const handleSelect = useCallback((next: SceneSelection | null) => {
    setSelection(next);
  }, []);

  const handleHover = useCallback((next: SceneSelection | null) => {
    setHover(next);
  }, []);

  if (isLoading) return <SceneLoading />;
  if (isError || (data && !data.success)) {
    return <SceneError message="Could not load 3D scene." onRetry={() => refetch()} />;
  }
  if (!graph) return <SceneEmpty />;
  if (graph.floors.length === 0) return <SceneEmpty />;

  const selectedSummary = (() => {
    if (!selection) return null;
    if (selection.entityType === 'ROOM') {
      const room = graph.nodes.find((n) => n.entityId === selection.entityId);
      return room ? `Room ${room.label}` : null;
    }
    if (selection.entityType === 'SEAT') {
      const bed = graph.nodes.find((n) => n.entityId === selection.entityId);
      if (!bed) return null;
      const status = bed.visualState?.occupancy ?? 'VACANT';
      return `${bed.label} — ${status === 'VACANT' ? 'Vacant' : status === 'OCCUPIED' ? 'Occupied' : 'Reserved'}`;
    }
    return null;
  })();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={activeFloorIndex === null ? 'default' : 'outline'}
          onClick={() => setActiveFloorIndex(null)}
        >
          All floors
        </Button>
        {floorTabs.map((tab) => (
          <Button
            key={tab.id}
            type="button"
            size="sm"
            variant={activeFloorIndex === tab.index ? 'default' : 'outline'}
            onClick={() => setActiveFloorIndex(tab.index)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div
          className={cn(
            'relative overflow-hidden rounded-lg border border-border bg-[#0f1117]',
            isMobile ? 'min-h-[280px]' : 'h-[min(520px,60vh)] min-h-[360px]',
          )}
        >
          {isMobile ? (
            <MobileFallback graph={graph} />
          ) : (
            <SceneCanvas
              graph={graph}
              activeFloorIndex={activeFloorIndex}
              selection={selection}
              hover={hover}
              onSelect={handleSelect}
              onHover={handleHover}
            />
          )}
          {!isMobile && (
            <div className="pointer-events-none absolute bottom-3 left-3 rounded-md bg-background/70 px-2 py-1 text-xs text-muted-foreground backdrop-blur">
              rotate · zoom · pan
            </div>
          )}
        </div>

        <div className="space-y-3">
          {selectedSummary && (
            <p className="text-sm">
              <span className="text-muted-foreground">Selected:</span>{' '}
              <span className="font-medium">{selectedSummary}</span>
            </p>
          )}
          <SceneSelectionPanel graph={graph} selection={selection} />
        </div>
      </div>
    </div>
  );
}
