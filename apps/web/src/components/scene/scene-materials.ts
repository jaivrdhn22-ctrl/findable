import type { OccupancyVisualState } from '@findable/pg-scene';

export const SCENE_COLORS = {
  background: '#0f1117',
  floorSlab: '#2d3548',
  roomFill: '#2a3142',
  roomHover: '#3d4a66',
  roomSelected: '#4a6fa5',
  wallEdge: '#5a6478',
  bedBase: '#3b4252',
  label: '#e2e8f0',
  dimmed: 0.25,
} as const;

export const OCCUPANCY_COLORS: Record<OccupancyVisualState, string> = {
  VACANT: '#34d399',
  OCCUPIED: '#f87171',
  RESERVED: '#fbbf24',
  NOTICE_GIVEN: '#fb923c',
  VACATING: '#a78bfa',
};

export function occupancyLabel(status: OccupancyVisualState): string {
  switch (status) {
    case 'VACANT':
      return 'Vacant';
    case 'OCCUPIED':
      return 'Occupied';
    case 'RESERVED':
      return 'Reserved';
    case 'NOTICE_GIVEN':
      return 'Notice given';
    case 'VACATING':
      return 'Vacating';
    default:
      return status;
  }
}
