import { RoomType } from '@prisma/client';
import { defaultCapacityForRoomType } from './room-capacity';

describe('room-capacity', () => {
  it('returns fixed capacity for standard room types', () => {
    expect(defaultCapacityForRoomType(RoomType.SINGLE)).toBe(1);
    expect(defaultCapacityForRoomType(RoomType.DOUBLE)).toBe(2);
    expect(defaultCapacityForRoomType(RoomType.TRIPLE)).toBe(3);
  });

  it('requires explicit capacity for DORM', () => {
    expect(() => defaultCapacityForRoomType(RoomType.DORM)).toThrow();
    expect(defaultCapacityForRoomType(RoomType.DORM, 6)).toBe(6);
  });
});
