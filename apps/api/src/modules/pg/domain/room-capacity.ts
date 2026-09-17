import { RoomType } from '@prisma/client';

export function defaultCapacityForRoomType(roomType: RoomType, explicitCapacity?: number): number {
  if (roomType === RoomType.DORM) {
    if (!explicitCapacity || explicitCapacity < 1) {
      throw new Error('DORM rooms require an explicit capacity of at least 1');
    }
    return explicitCapacity;
  }

  switch (roomType) {
    case RoomType.SINGLE:
      return 1;
    case RoomType.DOUBLE:
      return 2;
    case RoomType.TRIPLE:
      return 3;
    default:
      return explicitCapacity && explicitCapacity > 0 ? explicitCapacity : 1;
  }
}

export function validateBedCountAgainstCapacity(bedCount: number, capacity: number): void {
  if (bedCount > capacity) {
    throw new Error(`Room cannot have more than ${capacity} beds for its capacity`);
  }
}
