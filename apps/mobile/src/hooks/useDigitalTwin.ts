import { useState, useEffect, useCallback, useRef } from 'react';
import { ApiClient } from '../api/client';
import { DigitalTwinConfig, SpatialObjectType, SpatialObject } from '@findable/shared-types';
import { usePgStore } from '../state/usePgStore';

interface UseDigitalTwinReturn {
  digitalTwin: DigitalTwinConfig | null;
  activeFloorId: string | null;
  setActiveFloorId: (floorId: string) => void;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  updateObjectTransform: (objectId: string, transform: any) => Promise<void>;
  updateObject: (objectId: string, updates: { transform?: any; dimensions?: any; metadata?: any; visible?: boolean; selectable?: boolean }) => Promise<void>;
  addRoom: (floorId: string, roomData: any) => Promise<any>;
  addSeat: (roomId: string, seatData: any) => Promise<any>;
  pendingChanges: boolean;
}

const DEBOUNCE_MS = 500;

export const useDigitalTwin = (pgId?: string): UseDigitalTwinReturn => {
  const { activePg, setActiveBlueprint } = usePgStore();
  const targetPgId = pgId || activePg?.id;

  const [digitalTwin, setDigitalTwin] = useState<DigitalTwinConfig | null>(null);
  const [activeFloorId, setActiveFloorId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingChanges, setPendingChanges] = useState(false);

  const debounceTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const pendingUpdates = useRef<Map<string, any>>(new Map());

  const refresh = useCallback(async () => {
    if (!targetPgId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await ApiClient.fetchDigitalTwin(targetPgId);
      if (res.success && res.data) {
        setDigitalTwin(res.data);
        if (!activeFloorId && res.data.floors.length > 0) {
          setActiveFloorId(res.data.floors[0].id);
        }
      } else {
        setError(res.error || 'Failed to load digital twin');
      }
    } catch (e: any) {
      setError(e.message || 'Failed to load digital twin');
    } finally {
      setLoading(false);
    }
  }, [targetPgId, activeFloorId]);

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

  const updateObjectTransform = useCallback(async (objectId: string, transform: any) => {
    if (!targetPgId || !digitalTwin) return;

    setDigitalTwin(prev => {
      if (!prev) return prev;
      return updateTransformInConfig(prev, objectId, transform);
    });

    pendingUpdates.current.set(objectId, { transform });

    debouncedSave(`transform-${objectId}`, async () => {
      const updates = Array.from(pendingUpdates.current.entries()).map(([id, data]) => ({ id, ...data }));
      pendingUpdates.current.clear();
      await ApiClient.updateDigitalTwinLayout(targetPgId, updates[0]);
      refresh();
    });
  }, [targetPgId, digitalTwin, debouncedSave, refresh]);

  const updateObject = useCallback(async (objectId: string, updates: any) => {
    if (!targetPgId || !digitalTwin) return;

    setDigitalTwin(prev => {
      if (!prev) return prev;
      return updateObjectInConfig(prev, objectId, updates);
    });

    pendingUpdates.current.set(objectId, updates);

    debouncedSave(`object-${objectId}`, async () => {
      const updateList = Array.from(pendingUpdates.current.entries()).map(([id, data]) => ({ id, ...data }));
      pendingUpdates.current.clear();
      await ApiClient.updateDigitalTwinObject(targetPgId, updateList[0]);
      refresh();
    });
  }, [targetPgId, digitalTwin, debouncedSave, refresh]);

  const addRoom = useCallback(async (floorId: string, roomData: any) => {
    if (!targetPgId) throw new Error('No PG selected');

    const floor = digitalTwin?.floors.find(f => f.id === floorId);
    if (!floor) throw new Error('Floor not found');

    const newRoom = await ApiClient.createRoom(targetPgId, floorId, roomData);
    if (!newRoom.success || !newRoom.data) throw new Error(newRoom.error || 'Failed to create room');

    await refresh();
    return newRoom.data;
  }, [targetPgId, digitalTwin, refresh]);

  const addSeat = useCallback(async (roomId: string, seatData: any) => {
    if (!targetPgId) throw new Error('No PG selected');

    const room = digitalTwin?.floors.flatMap(f => f.rooms).find(r => r.id === roomId);
    if (!room) throw new Error('Room not found');

    const floor = digitalTwin?.floors.find(f => f.rooms.some(r => r.id === roomId));
    if (!floor) throw new Error('Floor not found');

    const newSeat = await ApiClient.createSeat(targetPgId, floor.id, roomId, seatData);
    if (!newSeat.success || !newSeat.data) throw new Error(newSeat.error || 'Failed to create seat');

    await refresh();
    return newSeat.data;
  }, [targetPgId, digitalTwin, refresh]);

  return {
    digitalTwin,
    activeFloorId,
    setActiveFloorId,
    loading,
    error,
    refresh,
    updateObjectTransform,
    updateObject,
    addRoom,
    addSeat,
    pendingChanges,
  };
};

function updateTransformInConfig(config: any, objectId: string, transform: any): any {
  const clone = JSON.parse(JSON.stringify(config));

  const updateInObject = (obj: any): boolean => {
    if (obj.id === objectId) {
      obj.transform = { ...obj.transform, ...transform };
      return true;
    }
    if (obj.children) {
      for (const child of obj.children) {
        if (updateInObject(child)) return true;
      }
    }
    return false;
  };

  if (updateInObject(clone.building)) return clone;
  for (const floor of clone.floors) {
    if (updateInObject(floor)) return clone;
    for (const room of floor.rooms) {
      if (updateInObject(room)) return clone;
    }
    for (const obj of [...(floor.walls || []), ...(floor.doors || []), ...(floor.windows || []), ...(floor.corridors || []), ...(floor.stairs || []), ...(floor.lifts || []), ...(floor.balconies || []), ...(floor.commonAreas || [])]) {
      if (updateInObject(obj)) return clone;
    }
  }
  for (const obj of clone.globalObjects || []) {
    if (updateInObject(obj)) return clone;
  }

  return clone;
}

function updateObjectInConfig(config: any, objectId: string, updates: any): any {
  const clone = JSON.parse(JSON.stringify(config));

  const findAndUpdate = (obj: any): boolean => {
    if (obj.id === objectId) {
      Object.assign(obj, updates);
      return true;
    }
    if (obj.children) {
      for (const child of obj.children) {
        if (findAndUpdate(child)) return true;
      }
    }
    return false;
  };

  if (findAndUpdate(clone.building)) return clone;
  for (const floor of clone.floors) {
    if (findAndUpdate(floor)) return clone;
    for (const room of floor.rooms) {
      if (findAndUpdate(room)) return clone;
    }
    for (const obj of [...(floor.walls || []), ...(floor.doors || []), ...(floor.windows || []), ...(floor.corridors || []), ...(floor.stairs || []), ...(floor.lifts || []), ...(floor.balconies || []), ...(floor.commonAreas || [])]) {
      if (findAndUpdate(obj)) return clone;
    }
  }
  for (const obj of clone.globalObjects || []) {
    if (findAndUpdate(obj)) return clone;
  }

  return clone;
}