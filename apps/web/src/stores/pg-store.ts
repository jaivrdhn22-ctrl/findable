'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PG } from '@findable/shared-types';

interface PgState {
  activePgId: string | null;
  pgs: PG[];
  setPgs: (pgs: PG[]) => void;
  setActivePgId: (pgId: string | null) => void;
  getActivePg: () => PG | null;
}

export const usePgStore = create<PgState>()(
  persist(
    (set, get) => ({
      activePgId: null,
      pgs: [],
      setPgs: (pgs) => set({ pgs }),
      setActivePgId: (pgId) => set({ activePgId: pgId }),
      getActivePg: () => {
        const { activePgId, pgs } = get();
        if (!activePgId) return null;
        return pgs.find((pg) => pg.id === activePgId) ?? null;
      },
    }),
    { name: 'findable-pg' },
  ),
);
