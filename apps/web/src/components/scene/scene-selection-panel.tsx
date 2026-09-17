'use client';

import type { SceneGraph, SceneNode, SceneSelection } from '@findable/pg-scene';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { occupancyLabel } from './scene-materials';

interface SceneSelectionPanelProps {
  graph: SceneGraph;
  selection: SceneSelection | null;
}

function findNode(graph: SceneGraph, entityType: string, entityId: string): SceneNode | undefined {
  return graph.nodes.find((n) => n.entityType === entityType && n.entityId === entityId);
}

function countRoomBeds(graph: SceneGraph, roomId: string) {
  const beds = graph.nodes.filter((n) => n.entityType === 'SEAT' && n.metadata?.roomId === roomId);
  const occupied = beds.filter((b) => b.visualState?.occupancy === 'OCCUPIED').length;
  return { total: beds.length, occupied, vacant: beds.length - occupied };
}

export function SceneSelectionPanel({ graph, selection }: SceneSelectionPanelProps) {
  if (!selection) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Selected</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Click a room or bed in the 3D view.</p>
        </CardContent>
      </Card>
    );
  }

  if (selection.entityType === 'ROOM') {
    const room = findNode(graph, 'ROOM', selection.entityId);
    if (!room) return null;
    const counts = countRoomBeds(graph, room.entityId);
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Room {room.label}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p>
            <span className="text-muted-foreground">Type:</span>{' '}
            {String(room.metadata?.roomType ?? '—')}
          </p>
          <p>
            <span className="text-muted-foreground">Capacity:</span>{' '}
            {String(room.metadata?.capacity ?? '—')}
          </p>
          <p>
            <span className="text-muted-foreground">Beds:</span> {counts.total}
          </p>
          <p>
            <span className="text-muted-foreground">Occupied:</span> {counts.occupied}
          </p>
          <p>
            <span className="text-muted-foreground">Vacant:</span> {counts.vacant}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (selection.entityType === 'SEAT') {
    const bed = findNode(graph, 'SEAT', selection.entityId);
    if (!bed) return null;
    const occupancy = bed.visualState?.occupancy ?? 'VACANT';
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{bed.label ?? 'Bed'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p>
            <span className="text-muted-foreground">Status:</span> {occupancyLabel(occupancy)}
          </p>
          <p>
            <span className="text-muted-foreground">Room:</span>{' '}
            {String(bed.metadata?.roomNumber ?? '—')}
          </p>
          <p>
            <span className="text-muted-foreground">Floor:</span>{' '}
            {String(bed.metadata?.floorLabel ?? '—')}
          </p>
          {occupancy === 'OCCUPIED' && (
            <p className="pt-1 text-muted-foreground">Occupied</p>
          )}
        </CardContent>
      </Card>
    );
  }

  if (selection.entityType === 'FLOOR') {
    const floor = findNode(graph, 'FLOOR', selection.entityId);
    if (!floor) return null;
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{floor.label ?? 'Floor'}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Floor selected — use the floor tabs above to focus the view.</p>
        </CardContent>
      </Card>
    );
  }

  return null;
}
