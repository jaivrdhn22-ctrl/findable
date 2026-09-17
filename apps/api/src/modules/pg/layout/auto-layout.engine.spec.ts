import { RoomType } from '@prisma/client';
import { layoutFloor, layoutPgFloors } from './auto-layout.engine';

describe('AutoLayoutEngine', () => {
  it('produces deterministic room positions', () => {
    const input = {
      floorId: 'floor-1',
      rooms: [
        { id: 'room-b', roomType: RoomType.TRIPLE, capacity: 3, bedCount: 3 },
        { id: 'room-a', roomType: RoomType.DOUBLE, capacity: 2, bedCount: 2 },
      ],
    };

    const first = layoutFloor(input);
    const second = layoutFloor(input);

    expect(first).toEqual(second);
    expect(first.rooms[0].id).toBe('room-a');
    expect(first.rooms[1].id).toBe('room-b');
    expect(first.rooms[0].x).toBeLessThan(first.rooms[1].x);
  });

  it('places beds inside room bounds', () => {
    const result = layoutFloor({
      floorId: 'floor-1',
      rooms: [{ id: 'room-1', roomType: RoomType.DORM, capacity: 4, bedCount: 4 }],
    });

    const room = result.rooms[0];
    expect(room.beds).toHaveLength(4);
    for (const bed of room.beds) {
      expect(bed.x).toBeGreaterThanOrEqual(0);
      expect(bed.y).toBeGreaterThanOrEqual(0);
      expect(bed.x).toBeLessThan(room.width);
      expect(bed.y).toBeLessThan(room.height);
    }
  });

  it('layouts multiple floors independently', () => {
    const floors = layoutPgFloors([
      { floorId: 'f1', rooms: [{ id: 'r1', roomType: RoomType.SINGLE, capacity: 1, bedCount: 1 }] },
      { floorId: 'f2', rooms: [{ id: 'r2', roomType: RoomType.DOUBLE, capacity: 2, bedCount: 2 }] },
    ]);

    expect(floors).toHaveLength(2);
    expect(floors[0].floorId).toBe('f1');
    expect(floors[1].floorId).toBe('f2');
  });
});
