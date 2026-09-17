import { SceneService } from './scene.service';
import { LayoutService } from '../layout/layout.service';

describe('SceneService', () => {
  const layoutService = {
    getLayout: jest.fn(),
  };
  let service: SceneService;

  beforeEach(() => {
    service = new SceneService(layoutService as unknown as LayoutService);
    jest.clearAllMocks();
  });

  it('builds SceneGraph from layout data', async () => {
    layoutService.getLayout.mockResolvedValue({
      pgId: 'pg-1',
      floors: [
        {
          id: 'floor-1',
          floorNumber: 1,
          label: 'Floor 1',
          rooms: [
            {
              id: 'room-1',
              roomNumber: '101',
              roomType: 'DOUBLE',
              capacity: 2,
              x: 0,
              y: 0,
              width: 100,
              height: 80,
              beds: [
                { id: 'bed-1', label: 'Bed 1', status: 'VACANT', x: 10, y: 10 },
              ],
            },
          ],
        },
      ],
    });

    const graph = await service.getSceneGraph('pg-1');
    expect(graph.pgId).toBe('pg-1');
    expect(graph.nodes.some((n) => n.entityId === 'room-1')).toBe(true);
    expect(graph.nodes.some((n) => n.entityId === 'bed-1')).toBe(true);
  });
});
