import type { SceneGraph } from '@findable/pg-scene';
import {
  ApiResponse,
  PG,
  CreatePgRequest,
  UpdatePgRequest,
  CreateFloorRequest,
  UpdateFloorRequest,
  CreateRoomRequest,
  UpdateRoomRequest,
  CreateSeatRequest,
  UpdateSeatRequest,
  PgLayoutData,
  CreatePgSetupRequest,
} from '@findable/shared-types';
import { ApiClient } from './client';

export function createPgApi(client: ApiClient) {
  return {
    list(): Promise<ApiResponse<PG[]>> {
      return client.get<PG[]>('/pgs');
    },
    get(pgId: string): Promise<ApiResponse<PG>> {
      return client.get<PG>(`/pgs/${pgId}`);
    },
    create(data: CreatePgRequest): Promise<ApiResponse<PG>> {
      return client.post<PG>('/pgs', data);
    },
    setup(data: CreatePgSetupRequest): Promise<ApiResponse<PG>> {
      return client.post<PG>('/pgs/setup', data);
    },
    update(pgId: string, data: UpdatePgRequest): Promise<ApiResponse<PG>> {
      return client.patch<PG>(`/pgs/${pgId}`, data);
    },
    getSceneGraph(pgId: string): Promise<ApiResponse<SceneGraph>> {
      return client.get<SceneGraph>(`/pgs/${pgId}/scene-graph`);
    },
    getLayout(pgId: string): Promise<ApiResponse<PgLayoutData>> {
      return client.get<PgLayoutData>(`/pgs/${pgId}/layout`);
    },
    updateLayout(pgId: string, data: PgLayoutData): Promise<ApiResponse<PgLayoutData>> {
      return client.patch<PgLayoutData>(`/pgs/${pgId}/layout`, {
        floors: data.floors.map((floor) => ({
          id: floor.id,
          rooms: floor.rooms.map((room) => ({
            id: room.id,
            x: room.x,
            y: room.y,
            width: room.width,
            height: room.height,
            beds: room.beds.map((bed) => ({ id: bed.id, x: bed.x, y: bed.y })),
          })),
        })),
      });
    },
    applyAutoLayout(pgId: string): Promise<ApiResponse<PgLayoutData>> {
      return client.post<PgLayoutData>(`/pgs/${pgId}/layout/auto`);
    },
    createFloor(pgId: string, data: CreateFloorRequest) {
      return client.post(`/pgs/${pgId}/floors`, data);
    },
    updateFloor(pgId: string, floorId: string, data: UpdateFloorRequest) {
      return client.patch(`/pgs/${pgId}/floors/${floorId}`, data);
    },
    deleteFloor(pgId: string, floorId: string) {
      return client.delete(`/pgs/${pgId}/floors/${floorId}`);
    },
    createRoom(pgId: string, floorId: string, data: CreateRoomRequest) {
      return client.post(`/pgs/${pgId}/floors/${floorId}/rooms`, data);
    },
    updateRoom(pgId: string, floorId: string, roomId: string, data: UpdateRoomRequest) {
      return client.patch(`/pgs/${pgId}/floors/${floorId}/rooms/${roomId}`, data);
    },
    deleteRoom(pgId: string, floorId: string, roomId: string) {
      return client.delete(`/pgs/${pgId}/floors/${floorId}/rooms/${roomId}`);
    },
    createBed(pgId: string, floorId: string, roomId: string, data: CreateSeatRequest) {
      return client.post(`/pgs/${pgId}/floors/${floorId}/rooms/${roomId}/seats`, data);
    },
    updateBed(pgId: string, floorId: string, roomId: string, bedId: string, data: UpdateSeatRequest) {
      return client.patch(`/pgs/${pgId}/floors/${floorId}/rooms/${roomId}/seats/${bedId}`, data);
    },
    deleteBed(pgId: string, floorId: string, roomId: string, bedId: string) {
      return client.delete(`/pgs/${pgId}/floors/${floorId}/rooms/${roomId}/seats/${bedId}`);
    },
    getFloors(pgId: string) {
      return client.get(`/pgs/${pgId}/floors`);
    },
  };
}
