import { useState, useEffect, useCallback, useRef } from 'react';
import { ApiClient } from '../api/client';
import { BlueprintData, BlueprintFloor, BlueprintRoom, BlueprintSeat, SeatStatus, RoomType } from '@findable/shared-types';
import { usePgStore } from '../state/usePgStore';

interface UseBlueprintReturn {
  blueprint: BlueprintData | null;
  activeFloorId: string | null;
  setActiveFloorId: (floorId: string) => void;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  updateRoomPosition: (roomId: string, x: number, y: number, w?: number, h?: number) => Promise<void>;
  updateSeatPosition: (seatId: string, x: number, y: number) => Promise<void>;
  updateSeatStatus: (seatId: string, status: SeatStatus) => Promise<void>;
  updateSeatPublic: (seatId: string, isPublic: boolean) => Promise<void>;
  addRoom: (floorId: string, room: Omit<BlueprintRoom, 'id' | 'seats'>) => Promise<BlueprintRoom>;
  addSeat: (roomId: string, seat: Omit<BlueprintSeat, 'id'>) => Promise<BlueprintSeat>;
  deleteRoom: (roomId: string) => Promise<void>;
  deleteSeat: (seatId: string) => Promise<void>;
  pendingChanges: boolean;
}

const DEBOUNCE_MS = 500;

export const useBlueprint = (pgId?: string): UseBlueprintReturn => {
  const { activePg, setActiveBlueprint } = usePgStore();
  const targetPgId = pgId || activePg?.id;

  const [blueprint, setBlueprint] = useState<BlueprintData | null>(null);
  const [activeFloorId, setActiveFloorId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingChanges, setPendingChanges] = useState(false);

  const debounceTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const pendingRoomUpdates = useRef<Map<string, { x: number; y: number; w: number; h: number }>>(new Map());
  const pendingSeatUpdates = useRef<Map<string, { x: number; y: number }>>(new Map());

  const refresh = useCallback(async () => {
    if (!targetPgId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await ApiClient.fetchBlueprint(targetPgId);
      if (res.success && res.data) {
        setBlueprint(res.data);
        setActiveBlueprint(res.data);
        if (!activeFloorId && res.data.floors.length > 0) {
          setActiveFloorId(res.data.floors[0].floor_id);
        }
      } else {
        setError(res.error || 'Failed to load blueprint');
      }
    } catch (e: any) {
      setError(e.message || 'Failed to load blueprint');
    } finally {
      setLoading(false);
    }
  }, [targetPgId, activeFloorId, setActiveBlueprint]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const debouncedSave = useCallback((key: string, fn: () => Promise<void>) => {
    const existing = debounceTimers.current.get(key);
    if (existing) clearTimeout(existing);
    const timer = setTimeout(async () => {
      setPendingChanges(true);
      try {
        await fn();
      } finally {
        setPendingChanges(false);
        debounceTimers.current.delete(key);
      }
    }, DEBOUNCE_MS);
    debounceTimers.current.set(key, timer);
  }, []);

  const updateRoomPosition = useCallback(async (roomId: string, x: number, y: number, w?: number, h?: number) => {
    if (!targetPgId || !blueprint) return;

    const room = blueprint.floors.flatMap(f => f.rooms).find(r => r.id === roomId);
    if (!room) return;

    const newW = w ?? room.w;
    const newH = h ?? room.h;

    setBlueprint(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        floors: prev.floors.map(floor => ({
          ...floor,
          rooms: floor.rooms.map(r =>
            r.id === roomId ? { ...r, x, y, w: newW, h: newH } : r
          ),
        })),
      };
    });

    pendingRoomUpdates.current.set(roomId, { x, y, w: newW, h: newH });

    debouncedSave(`room-${roomId}`, async () => {
      const updates = Array.from(pendingRoomUpdates.current.entries()).map(([id, pos]) => ({ id, ...pos }));
      pendingRoomUpdates.current.clear();
      await ApiClient.updateBlueprintLayout(targetPgId, [
        ...blueprint.floors.map(floor => ({
          id: floor.floor_id,
          label: floor.label,
          rooms: floor.rooms
            .filter(r => pendingRoomUpdates.current.has(r.id) || r.id === roomId)
            .map(r => {
              const pending = pendingRoomUpdates.current.get(r.id);
              return {
                id: r.id,
                x: pending?.x ?? r.x,
                y: pending?.y ?? r.y,
                w: pending?.w ?? r.w,
                h: pending?.h ?? r.h,
              };
            }),
        })),
      ]);
      refresh();
    });
  }, [targetPgId, blueprint, debouncedSave, refresh]);

  const updateSeatPosition = useCallback(async (seatId: string, x: number, y: number) => {
    if (!targetPgId || !blueprint) return;

    setBlueprint(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        floors: prev.floors.map(floor => ({
          ...floor,
          rooms: floor.rooms.map(room => ({
            ...room,
            seats: room.seats.map(seat =>
              seat.id === seatId ? { ...seat, x, y } : seat
            ),
          })),
        })),
      };
    });

    pendingSeatUpdates.current.set(seatId, { x, y });

    debouncedSave(`seat-${seatId}`, async () => {
      const updates = Array.from(pendingSeatUpdates.current.entries()).map(([id, pos]) => ({ id, ...pos }));
      pendingSeatUpdates.current.clear();
      await ApiClient.updateSeatPositions(targetPgId, updates);
      refresh();
    });
  }, [targetPgId, blueprint, debouncedSave, refresh]);

  const updateSeatStatus = useCallback(async (seatId: string, status: SeatStatus) => {
    if (!targetPgId || !blueprint) return;

    setBlueprint(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        floors: prev.floors.map(floor => ({
          ...floor,
          rooms: floor.rooms.map(room => ({
            ...room,
            seats: room.seats.map(seat =>
              seat.id === seatId ? { ...seat, status } : seat
            ),
          })),
        })),
      };
    });

    const seat = blueprint.floors.flatMap(f => f.rooms.flatMap(r => r.seats)).find(s => s.id === seatId);
    if (!seat) return;

    const room = blueprint.floors.flatMap(f => f.rooms).find(r => r.seats.some(s => s.id === seatId));
    if (!room) return;

    await ApiClient.updateSeat(targetPgId, room.floorId, room.id, seatId, { status });
    refresh();
  }, [targetPgId, blueprint, refresh]);

  const updateSeatPublic = useCallback(async (seatId: string, isPublic: boolean) => {
    if (!targetPgId || !blueprint) return;

    setBlueprint(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        floors: prev.floors.map(floor => ({
          ...floor,
          rooms: floor.rooms.map(room => ({
            ...room,
            seats: room.seats.map(seat =>
              seat.id === seatId ? { ...seat, public: isPublic } : seat
            ),
          })),
        })),
      };
    });

    const seat = blueprint.floors.flatMap(f => f.rooms.flatMap(r => r.seats)).find(s => s.id === seatId);
    if (!seat) return;

    const room = blueprint.floors.flatMap(f => f.rooms).find(r => r.seats.some(s => s.id === seatId));
    if (!room) return;

    await ApiClient.updateSeat(targetPgId, room.floorId, room.id, seatId, { isPublicListed: isPublic });
    refresh();
  }, [targetPgId, blueprint, refresh]);

  const addRoom = useCallback(async (floorId: string, roomData: Omit<BlueprintRoom, 'id' | 'seats'>) => {
    if (!targetPgId) throw new Error('No PG selected');

    const floor = blueprint?.floors.find(f => f.floor_id === floorId);
    if (!floor) throw new Error('Floor not found');

    const newRoomNumber = `R${Date.now().toString(36).toUpperCase()}`;
    const res = await ApiClient.createRoom(targetPgId, floorId, {
      roomNumber: newRoomNumber,
      roomType: (roomData.roomType || RoomType.SINGLE) as RoomType,
      genderRestriction: roomData.gender || undefined,
      baseRent: 0,
      x: roomData.x,
      y: roomData.y,
      width: roomData.w,
      height: roomData.h,
    });

    if (!res.success || !res.data) throw new Error(res.error || 'Failed to create room');

    await refresh();
    return res.data;
  }, [targetPgId, blueprint, refresh]);

  const addSeat = useCallback(async (roomId: string, seatData: Omit<BlueprintSeat, 'id'>) => {
    if (!targetPgId) throw new Error('No PG selected');

    const room = blueprint?.floors.flatMap(f => f.rooms).find(r => r.id === roomId);
    if (!room) throw new Error('Room not found');

    const floor = blueprint?.floors.find(f => f.rooms.some(r => r.id === roomId));
    if (!floor) throw new Error('Floor not found');

    const newLabel = `S${Date.now().toString(36).toUpperCase()}`;
    const res = await ApiClient.createSeat(targetPgId, floor.floor_id, roomId, {
      label: newLabel,
      x: seatData.x,
      y: seatData.y,
      status: seatData.status || SeatStatus.VACANT,
      isPublicListed: seatData.public ?? true,
    });

    if (!res.success || !res.data) throw new Error(res.error || 'Failed to create seat');

    await refresh();
    return res.data;
  }, [targetPgId, blueprint, refresh]);

  const deleteRoom = useCallback(async (roomId: string) => {
    if (!targetPgId) return;

    const room = blueprint?.floors.flatMap(f => f.rooms).find(r => r.id === roomId);
    if (!room) return;

    const floor = blueprint?.floors.find(f => f.rooms.some(r => r.id === roomId));
    if (!floor) return;

    await ApiClient.deleteRoom(targetPgId, floor.floor_id, roomId);
    await refresh();
  }, [targetPgId, blueprint, refresh]);

  const deleteSeat = useCallback(async (seatId: string) => {
    if (!targetPgId) return;

    const seat = blueprint?.floors.flatMap(f => f.rooms.flatMap(r => r.seats)).find(s => s.id === seatId);
    if (!seat) return;

    const room = blueprint?.floors.flatMap(f => f.rooms).find(r => r.seats.some(s => s.id === seatId));
    if (!room) return;

    const floor = blueprint?.floors.find(f => f.rooms.some(r => r.seats.some(s => s.id === seatId)));
    if (!floor) return;

    await ApiClient.deleteSeat(targetPgId, floor.floor_id, room.id, seatId);
    await refresh();
  }, [targetPgId, blueprint, refresh]);

  return {
    blueprint,
    activeFloorId,
    setActiveFloorId,
    loading,
    error,
    refresh,
    updateRoomPosition,
    updateSeatPosition,
    updateSeatStatus,
    updateSeatPublic,
    addRoom,
    addSeat,
    deleteRoom,
    deleteSeat,
    pendingChanges,
  };
};