import type { PgLayoutData } from '@findable/shared-types';
import { buildSceneGraph } from './scene-builder';

const sampleLayout = {
  pgId: 'pg-1',
  floors: [
    {
      id: 'floor-1',
      floorNumber: 1,
      label: 'Floor 1',
      rooms: [
        {
          id: 'room-101',
          roomNumber: '101',
          roomType: 'DOUBLE',
          capacity: 2,
          x: 0,
          y: 0,
          width: 120,
          height: 100,
          beds: [
            { id: 'bed-1', label: 'Bed 1', status: 'VACANT', x: 12, y: 20 },
            { id: 'bed-2', label: 'Bed 2', status: 'OCCUPIED', x: 48, y: 20 },
          ],
        },
      ],
    },
    {
      id: 'floor-2',
      floorNumber: 2,
      label: 'Floor 2',
      rooms: [
        {
          id: 'room-201',
          roomNumber: '201',
          roomType: 'SINGLE',
          capacity: 1,
          x: 10,
          y: 10,
          width: 80,
          height: 80,
          beds: [{ id: 'bed-3', label: 'Bed 1', status: 'RESERVED', x: 10, y: 10 }],
        },
      ],
    },
  ],
} as PgLayoutData;

describe('buildSceneGraph', () => {
  it('generates deterministic SceneGraph for same input', () => {
    const a = buildSceneGraph(sampleLayout);
    const b = buildSceneGraph(sampleLayout);
    expect(a).toEqual(b);
  });

  it('uses stable entity IDs from database', () => {
    const graph = buildSceneGraph(sampleLayout);
    const room = graph.nodes.find((n) => n.entityType === 'ROOM' && n.entityId === 'room-101');
    const bed = graph.nodes.find((n) => n.entityType === 'SEAT' && n.entityId === 'bed-1');
    expect(room?.entityId).toBe('room-101');
    expect(bed?.entityId).toBe('bed-1');
    expect(bed?.parentId).toBe(room?.id);
  });

  it('preserves parent-child hierarchy', () => {
    const graph = buildSceneGraph(sampleLayout);
    const floor = graph.nodes.find((n) => n.entityId === 'floor-1');
    const room = graph.nodes.find((n) => n.entityId === 'room-101');
    expect(room?.parentId).toBe(floor?.id);
  });

  it('maps occupancy to visualState', () => {
    const graph = buildSceneGraph(sampleLayout);
    const vacant = graph.nodes.find((n) => n.entityId === 'bed-1');
    const occupied = graph.nodes.find((n) => n.entityId === 'bed-2');
    const reserved = graph.nodes.find((n) => n.entityId === 'bed-3');
    expect(vacant?.visualState?.occupancy).toBe('VACANT');
    expect(occupied?.visualState?.occupancy).toBe('OCCUPIED');
    expect(reserved?.visualState?.occupancy).toBe('RESERVED');
  });

  it('places floors at different Y levels', () => {
    const graph = buildSceneGraph(sampleLayout);
    const f1 = graph.nodes.find((n) => n.entityId === 'floor-1');
    const f2 = graph.nodes.find((n) => n.entityId === 'floor-2');
    expect(f2!.transform.position.y).toBeGreaterThan(f1!.transform.position.y);
  });

  it('updates room transform when layout position changes', () => {
    const moved = {
      ...sampleLayout,
      floors: [
        {
          ...sampleLayout.floors[0],
          rooms: [{ ...sampleLayout.floors[0].rooms[0], x: 200, y: 50 }],
        },
      ],
    };
    const original = buildSceneGraph(sampleLayout);
    const updated = buildSceneGraph(moved);
    const origRoom = original.nodes.find((n) => n.entityId === 'room-101')!;
    const movedRoom = updated.nodes.find((n) => n.entityId === 'room-101')!;
    expect(movedRoom.transform.position.x).not.toBe(origRoom.transform.position.x);
  });

  it('handles empty PG', () => {
    const graph = buildSceneGraph({ pgId: 'empty', floors: [] });
    expect(graph.nodes.length).toBe(1);
    expect(graph.floors.length).toBe(0);
    expect(graph.bounds.maxX).toBeGreaterThanOrEqual(graph.bounds.minX);
  });

  it('computes scene bounds', () => {
    const graph = buildSceneGraph(sampleLayout);
    expect(graph.bounds.maxX).toBeGreaterThan(graph.bounds.minX);
    expect(graph.bounds.maxY).toBeGreaterThan(graph.bounds.minY);
  });
});
