import { create } from 'zustand';
import { PG, BlueprintData } from '@findable/shared-types';

interface PgState {
  activePg: PG | null;
  activeBlueprint: BlueprintData | null;
  setActivePg: (pg: PG) => void;
  setActiveBlueprint: (blueprint: BlueprintData) => void;
  clearPgContext: () => void;
}

export const usePgStore = create<PgState>((set) => ({
  activePg: null,
  activeBlueprint: null,
  setActivePg: (pg) => set({ activePg: pg }),
  setActiveBlueprint: (blueprint) => set({ activeBlueprint: blueprint }),
  clearPgContext: () => set({ activePg: null, activeBlueprint: null }),
}));
