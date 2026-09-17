import { RoomType } from '@prisma/client';

export interface AutoLayoutRoomInput {
  id: string;
  roomType: RoomType;
  capacity: number;
  bedCount: number;
}

export interface AutoLayoutRoomOutput {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  beds: { index: number; x: number; y: number }[];
}

export interface AutoLayoutFloorInput {
  floorId: string;
  rooms: AutoLayoutRoomInput[];
}

export interface AutoLayoutFloorOutput {
  floorId: string;
  rooms: AutoLayoutRoomOutput[];
}

const ROOM_GAP = 24;
const FLOOR_PADDING = 16;
const BED_PADDING = 12;
const BED_SIZE = 28;

function roomDimensions(bedCount: number): { width: number; height: number } {
  const cols = Math.max(1, Math.ceil(Math.sqrt(Math.max(bedCount, 1))));
  const rows = Math.max(1, Math.ceil(bedCount / cols));
  const width = BED_PADDING * 2 + cols * BED_SIZE + (cols - 1) * 8;
  const height = BED_PADDING * 2 + rows * BED_SIZE + (rows - 1) * 8 + 20;
  return {
    width: Math.max(100, width),
    height: Math.max(80, height),
  };
}

function layoutBedsInRoom(bedCount: number) {
  const beds: { index: number; x: number; y: number }[] = [];
  if (bedCount <= 0) return beds;

  const cols = Math.max(1, Math.ceil(Math.sqrt(bedCount)));

  for (let i = 0; i < bedCount; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    beds.push({
      index: i,
      x: BED_PADDING + col * (BED_SIZE + 8),
      y: BED_PADDING + 16 + row * (BED_SIZE + 8),
    });
  }

  return beds;
}

export function layoutFloor(floor: AutoLayoutFloorInput): AutoLayoutFloorOutput {
  const sortedRooms = [...floor.rooms].sort((a, b) => a.id.localeCompare(b.id));
  const cols = Math.max(1, Math.ceil(Math.sqrt(sortedRooms.length)));
  let currentCol = 0;
  let rowMaxHeight = 0;
  let xCursor = FLOOR_PADDING;
  let yCursor = FLOOR_PADDING;

  const roomOutputs: AutoLayoutRoomOutput[] = [];

  for (let i = 0; i < sortedRooms.length; i++) {
    const room = sortedRooms[i];
    const bedCount = Math.max(room.bedCount, room.capacity > 0 ? Math.min(room.bedCount, room.capacity) : room.bedCount);
    const dims = roomDimensions(Math.max(bedCount, 1));

    if (currentCol >= cols) {
      currentCol = 0;
      xCursor = FLOOR_PADDING;
      yCursor += rowMaxHeight + ROOM_GAP;
      rowMaxHeight = 0;
    }

    const beds = layoutBedsInRoom(bedCount);

    roomOutputs.push({
      id: room.id,
      x: xCursor,
      y: yCursor,
      width: dims.width,
      height: dims.height,
      beds,
    });

    xCursor += dims.width + ROOM_GAP;
    rowMaxHeight = Math.max(rowMaxHeight, dims.height);
    currentCol += 1;
  }

  return {
    floorId: floor.floorId,
    rooms: roomOutputs,
  };
}

export function layoutPgFloors(floors: AutoLayoutFloorInput[]): AutoLayoutFloorOutput[] {
  return floors.map((floor) => layoutFloor(floor));
}
