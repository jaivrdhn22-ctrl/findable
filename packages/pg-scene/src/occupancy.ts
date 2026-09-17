import type { OccupancyVisualState } from './types';

export function mapSeatStatusToOccupancy(status: string): OccupancyVisualState {
  switch (status) {
    case 'OCCUPIED':
      return 'OCCUPIED';
    case 'RESERVED':
      return 'RESERVED';
    case 'VACANT':
    default:
      return 'VACANT';
  }
}
