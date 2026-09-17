import type { SceneBounds, SceneNode } from './types';

const EMPTY_BOUNDS: SceneBounds = {
  minX: 0,
  minY: 0,
  minZ: 0,
  maxX: 1,
  maxY: 1,
  maxZ: 1,
};

export function computeSceneBounds(nodes: SceneNode[]): SceneBounds {
  if (nodes.length === 0) return EMPTY_BOUNDS;

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const node of nodes) {
    const { position } = node.transform;
    const { width, height, depth } = node.dimensions;
    const hx = width / 2;
    const hy = height / 2;
    const hz = depth / 2;

    minX = Math.min(minX, position.x - hx);
    minY = Math.min(minY, position.y - hy);
    minZ = Math.min(minZ, position.z - hz);
    maxX = Math.max(maxX, position.x + hx);
    maxY = Math.max(maxY, position.y + hy);
    maxZ = Math.max(maxZ, position.z + hz);
  }

  return { minX, minY, minZ, maxX, maxY, maxZ };
}

export function boundsCenter(bounds: SceneBounds) {
  return {
    x: (bounds.minX + bounds.maxX) / 2,
    y: (bounds.minY + bounds.maxY) / 2,
    z: (bounds.minZ + bounds.maxZ) / 2,
  };
}

export function boundsRadius(bounds: SceneBounds): number {
  const dx = bounds.maxX - bounds.minX;
  const dy = bounds.maxY - bounds.minY;
  const dz = bounds.maxZ - bounds.minZ;
  return Math.max(dx, dy, dz) / 2;
}
