import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PgStructureService } from './pg-structure.service';
import { defaultCapacityForRoomType } from './domain/room-capacity';
import { CreatePgDto } from './dto/create-pg.dto';
import { UpdatePgDto } from './dto/update-pg.dto';
import { CreateFloorDto } from './dto/create-floor.dto';
import { UpdateFloorDto } from './dto/update-floor.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { CreateSeatDto } from './dto/create-seat.dto';
import { UpdateSeatDto } from './dto/update-seat.dto';
import { SaveBlueprintDto, UpdateBlueprintLayoutDto } from './dto/blueprint.dto';
import { SaveDigitalTwinDto, DigitalTwinConfigDto, UpdateDigitalTwinLayoutDto, UpdateDigitalTwinObjectDto } from './dto/digital-twin.dto';
import { BusinessErrorCode, BusinessException } from '../../common/exceptions/business.exception';
import { SeatStatus as PrismaSeatStatus, Floor, Room, Seat, PG } from '@prisma/client';
import { BlueprintData, BlueprintFloor, BlueprintRoom, BlueprintSeat, SeatStatus as SharedSeatStatus, RoomType as SharedRoomType } from '@findable/shared-types';
import { DigitalTwinConfig, DigitalTwinRoom, DigitalTwinFloor, DigitalTwinSeat, SpatialObject, SpatialObjectType, Vector3, EulerRotation, Dimensions3D, Transform3D } from '@findable/shared-types';

@Injectable()
export class PgService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly structureService: PgStructureService,
  ) {}

  async create(ownerId: string, dto: CreatePgDto) {
    return this.prisma.pG.create({
      data: {
        ownerId,
        name: dto.name,
        description: dto.description,
        address: dto.address,
        contactPhone: dto.contactPhone,
        contactEmail: dto.contactEmail,
        pgType: dto.pgType ?? 'OTHER',
        securityDepositDefault: dto.securityDepositDefault,
        lat: dto.lat,
        lng: dto.lng,
        genderType: dto.genderType,
        amenities: dto.amenities,
        coverPhotos: dto.coverPhotos,
        featureConfig: dto.featureConfig || {
          enableNotices: true,
          enableUtilityBilling: true,
          enablePublicDiscovery: false,
          enableOnlinePayments: false,
          autoApproveJoinRequests: false,
        },
      },
    });
  }

  async findAll(ownerId: string) {
    const pgs = await this.prisma.pG.findMany({
      where: { ownerId },
      include: {
        floors: {
          include: {
            rooms: { include: { seats: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return pgs.map((pg) => ({
      ...pg,
      summary: this.buildPgSummary(pg),
    }));
  }

  private buildPgSummary(pg: {
    floors: { rooms: { seats: { status: string }[] }[] }[];
  }) {
    let roomCount = 0;
    let bedCount = 0;
    let occupiedBeds = 0;
    let vacantBeds = 0;

    for (const floor of pg.floors) {
      roomCount += floor.rooms.length;
      for (const room of floor.rooms) {
        bedCount += room.seats.length;
        for (const seat of room.seats) {
          if (seat.status === 'OCCUPIED' || seat.status === 'RESERVED') {
            occupiedBeds += 1;
          } else {
            vacantBeds += 1;
          }
        }
      }
    }

    return { floorCount: pg.floors.length, roomCount, bedCount, occupiedBeds, vacantBeds };
  }

  async findOne(id: string) {
    const pg = await this.prisma.pG.findUnique({
      where: { id },
      include: {
        floors: {
          include: {
            rooms: {
              include: {
                seats: true,
              },
            },
          },
        },
      },
    });

    if (!pg) {
      throw BusinessException.notFound(BusinessErrorCode.PG_NOT_FOUND, 'PG');
    }

    return { ...pg, summary: this.buildPgSummary(pg) };
  }

  async findOneBasic(id: string) {
    const pg = await this.prisma.pG.findUnique({
      where: { id },
    });

    if (!pg) {
      throw BusinessException.notFound(BusinessErrorCode.PG_NOT_FOUND, 'PG');
    }

    return pg;
  }

  async update(id: string, dto: UpdatePgDto) {
    await this.findOneBasic(id);

    return this.prisma.pG.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        address: dto.address,
        contactPhone: dto.contactPhone,
        contactEmail: dto.contactEmail,
        pgType: dto.pgType,
        securityDepositDefault: dto.securityDepositDefault,
        lat: dto.lat,
        lng: dto.lng,
        genderType: dto.genderType,
        amenities: dto.amenities,
        coverPhotos: dto.coverPhotos,
        featureConfig: dto.featureConfig,
      },
    });
  }

  async delete(id: string) {
    await this.findOneBasic(id);

    await this.prisma.pG.delete({
      where: { id },
    });

    return { message: 'PG deleted successfully' };
  }

  async verifyOwnership(pgId: string, ownerId: string) {
    const pg = await this.prisma.pG.findUnique({
      where: { id: pgId },
      select: { ownerId: true },
    });

    if (!pg) {
      throw BusinessException.notFound(BusinessErrorCode.PG_NOT_FOUND, 'PG');
    }

    if (pg.ownerId !== ownerId) {
      throw BusinessException.forbidden(BusinessErrorCode.FORBIDDEN_PG_ACCESS, 'You do not own this PG');
    }

    return pg;
  }

  // Floor CRUD
  async createFloor(pgId: string, dto: CreateFloorDto) {
    await this.findOneBasic(pgId);

    const existingFloor = await this.prisma.floor.findFirst({
      where: { pgId, floorNumber: dto.floorNumber },
    });

    if (existingFloor) {
      throw BusinessException.conflict(BusinessErrorCode.DUPLICATE_FLOOR_NUMBER, 'Floor number already exists in this PG');
    }

    return this.prisma.floor.create({
      data: {
        pgId,
        floorNumber: dto.floorNumber,
        label: dto.label,
      },
    });
  }

  async getFloors(pgId: string) {
    await this.findOneBasic(pgId);

    const floors = await this.prisma.floor.findMany({
      where: { pgId },
      include: {
        rooms: {
          include: {
            seats: true,
          },
        },
      },
      orderBy: { floorNumber: 'asc' },
    });

    return floors.map((floor) => ({
      ...floor,
      summary: this.buildFloorSummary(floor),
    }));
  }

  private buildFloorSummary(floor: { rooms: { seats: { status: string }[] }[] }) {
    let occupiedBeds = 0;
    let vacantBeds = 0;
    for (const room of floor.rooms) {
      for (const seat of room.seats) {
        if (seat.status === 'OCCUPIED' || seat.status === 'RESERVED') {
          occupiedBeds += 1;
        } else {
          vacantBeds += 1;
        }
      }
    }
    return { roomCount: floor.rooms.length, occupiedBeds, vacantBeds };
  }

  async getFloor(pgId: string, floorId: string) {
    await this.findOneBasic(pgId);

    const floor = await this.prisma.floor.findUnique({
      where: { id: floorId },
      include: {
        rooms: {
          include: {
            seats: true,
          },
        },
      },
    });

    if (!floor || floor.pgId !== pgId) {
      throw BusinessException.notFound(BusinessErrorCode.FLOOR_NOT_FOUND, 'Floor');
    }

    return floor;
  }

  async updateFloor(pgId: string, floorId: string, dto: UpdateFloorDto) {
    await this.getFloor(pgId, floorId);

    if (dto.floorNumber !== undefined) {
      const existingFloor = await this.prisma.floor.findFirst({
        where: { pgId, floorNumber: dto.floorNumber, NOT: { id: floorId } },
      });

      if (existingFloor) {
        throw BusinessException.conflict(BusinessErrorCode.DUPLICATE_FLOOR_NUMBER, 'Floor number already exists in this PG');
      }
    }

    return this.prisma.floor.update({
      where: { id: floorId },
      data: {
        floorNumber: dto.floorNumber,
        label: dto.label,
      },
    });
  }

  async deleteFloor(pgId: string, floorId: string) {
    await this.getFloor(pgId, floorId);
    await this.structureService.assertFloorDeletable(floorId);

    await this.prisma.floor.delete({
      where: { id: floorId },
    });

    return { message: 'Floor deleted successfully' };
  }

  // Room CRUD
  async createRoom(pgId: string, floorId: string, dto: CreateRoomDto) {
    await this.getFloor(pgId, floorId);

    const existingRoom = await this.prisma.room.findFirst({
      where: { floorId, roomNumber: dto.roomNumber },
    });

    if (existingRoom) {
      throw BusinessException.conflict(BusinessErrorCode.DUPLICATE_ROOM_NUMBER, 'Room number already exists on this floor');
    }

    const capacity = defaultCapacityForRoomType(dto.roomType, dto.capacity);

    return this.prisma.room.create({
      data: {
        floorId,
        roomNumber: dto.roomNumber,
        roomType: dto.roomType,
        capacity,
        genderRestriction: dto.genderRestriction,
        baseRent: dto.baseRent,
        x: dto.x ?? 0,
        y: dto.y ?? 0,
        width: dto.width ?? 100,
        height: dto.height ?? 80,
      },
    });
  }

  async getRooms(pgId: string, floorId: string) {
    await this.getFloor(pgId, floorId);

    return this.prisma.room.findMany({
      where: { floorId },
      include: {
        seats: true,
      },
      orderBy: { roomNumber: 'asc' },
    });
  }

  async getRoom(pgId: string, floorId: string, roomId: string) {
    await this.getFloor(pgId, floorId);

    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: {
        seats: true,
      },
    });

    if (!room || room.floorId !== floorId) {
      throw BusinessException.notFound(BusinessErrorCode.ROOM_NOT_FOUND, 'Room');
    }

    return room;
  }

  async updateRoom(pgId: string, floorId: string, roomId: string, dto: UpdateRoomDto) {
    await this.getRoom(pgId, floorId, roomId);

    if (dto.roomNumber !== undefined) {
      const existingRoom = await this.prisma.room.findFirst({
        where: { floorId, roomNumber: dto.roomNumber, NOT: { id: roomId } },
      });

      if (existingRoom) {
        throw BusinessException.conflict(BusinessErrorCode.DUPLICATE_ROOM_NUMBER, 'Room number already exists on this floor');
      }
    }

    const existing = await this.getRoom(pgId, floorId, roomId);
    const nextRoomType = dto.roomType ?? existing.roomType;
    const capacity = dto.capacity ?? (dto.roomType ? defaultCapacityForRoomType(nextRoomType, dto.capacity) : existing.capacity);

    if (existing.seats.length > capacity) {
      throw BusinessException.conflict(
        BusinessErrorCode.CAPACITY_EXCEEDED,
        `Room capacity cannot be less than current bed count (${existing.seats.length})`,
      );
    }

    return this.prisma.room.update({
      where: { id: roomId },
      data: {
        roomNumber: dto.roomNumber,
        roomType: dto.roomType,
        capacity,
        genderRestriction: dto.genderRestriction,
        baseRent: dto.baseRent,
        x: dto.x,
        y: dto.y,
        width: dto.width,
        height: dto.height,
      },
    });
  }

  async deleteRoom(pgId: string, floorId: string, roomId: string) {
    await this.getRoom(pgId, floorId, roomId);
    await this.structureService.assertRoomDeletable(roomId);

    await this.prisma.room.delete({
      where: { id: roomId },
    });

    return { message: 'Room deleted successfully' };
  }

  // Seat CRUD
  async createSeat(pgId: string, floorId: string, roomId: string, dto: CreateSeatDto) {
    const room = await this.getRoom(pgId, floorId, roomId);

    if (room.seats.length >= room.capacity) {
      throw BusinessException.conflict(
        BusinessErrorCode.CAPACITY_EXCEEDED,
        `Room has reached its capacity of ${room.capacity} beds`,
      );
    }

    const existingSeat = await this.prisma.seat.findFirst({
      where: { roomId, label: dto.label },
    });

    if (existingSeat) {
      throw BusinessException.conflict(BusinessErrorCode.DUPLICATE_SEAT_LABEL, 'Bed label already exists in this room');
    }

    return this.prisma.seat.create({
      data: {
        roomId,
        label: dto.label,
        x: dto.x ?? 0,
        y: dto.y ?? 0,
        status: dto.status ?? PrismaSeatStatus.VACANT,
        isPublicListed: dto.isPublicListed ?? true,
      },
    });
  }

  async getSeats(pgId: string, floorId: string, roomId: string) {
    await this.getRoom(pgId, floorId, roomId);

    return this.prisma.seat.findMany({
      where: { roomId },
      orderBy: { label: 'asc' },
    });
  }

  async getSeat(pgId: string, floorId: string, roomId: string, seatId: string) {
    await this.getRoom(pgId, floorId, roomId);

    const seat = await this.prisma.seat.findUnique({
      where: { id: seatId },
    });

    if (!seat || seat.roomId !== roomId) {
      throw BusinessException.notFound(BusinessErrorCode.SEAT_NOT_FOUND, 'Seat');
    }

    return seat;
  }

  async updateSeat(pgId: string, floorId: string, roomId: string, seatId: string, dto: UpdateSeatDto) {
    const seat = await this.getSeat(pgId, floorId, roomId, seatId);
    this.structureService.validateSeatStatusChange(seat.status, dto.status);

    if (dto.label !== undefined) {
      const existingSeat = await this.prisma.seat.findFirst({
        where: { roomId, label: dto.label, NOT: { id: seatId } },
      });

      if (existingSeat) {
        throw BusinessException.conflict(BusinessErrorCode.DUPLICATE_SEAT_LABEL, 'Seat label already exists in this room');
      }
    }

    return this.prisma.seat.update({
      where: { id: seatId },
      data: {
        label: dto.label,
        x: dto.x,
        y: dto.y,
        status: dto.status,
        isPublicListed: dto.isPublicListed,
      },
    });
  }

  async deleteSeat(pgId: string, floorId: string, roomId: string, seatId: string) {
    await this.getSeat(pgId, floorId, roomId, seatId);
    await this.structureService.assertSeatDeletable(seatId);

    await this.prisma.seat.delete({
      where: { id: seatId },
    });

    return { message: 'Bed deleted successfully' };
  }

  // Blueprint API
  async getBlueprint(pgId: string): Promise<BlueprintData> {
    await this.findOneBasic(pgId);

    const pg = await this.prisma.pG.findUnique({
      where: { id: pgId },
      include: {
        floors: {
          include: {
            rooms: {
              include: {
                seats: true,
              },
            },
          },
          orderBy: { floorNumber: 'asc' },
        },
      },
    });

    if (!pg) {
      throw BusinessException.notFound(BusinessErrorCode.PG_NOT_FOUND, 'PG');
    }

    return this.mapToBlueprint(pg);
  }

  private mapToBlueprint(pg: PG & {
    floors: (Floor & {
      rooms: (Room & { seats: Seat[] })[];
    })[];
  }): BlueprintData {
    return {
      pg_id: pg.id,
      floors: pg.floors.map((floor) => this.mapFloorToBlueprint(floor)),
    };
  }

  private mapFloorToBlueprint(floor: Floor & {
    rooms: (Room & { seats: Seat[] })[];
  }): BlueprintFloor {
    return {
      floor_id: floor.id,
      label: floor.label,
      floor_number: floor.floorNumber,
      rooms: floor.rooms.map((room) => this.mapRoomToBlueprint(room)),
    };
  }

  private mapRoomToBlueprint(room: Room & { seats: Seat[] }): BlueprintRoom {
    return {
      id: room.id,
      label: room.roomNumber,
      roomType: room.roomType as SharedRoomType,
      floorId: room.floorId,
      x: room.x,
      y: room.y,
      w: room.width,
      h: room.height,
      gender: room.genderRestriction ?? null,
      seats: room.seats.map((seat) => this.mapSeatToBlueprint(seat)),
    };
  }

  private mapSeatToBlueprint(seat: Seat): BlueprintSeat {
    return {
      id: seat.id,
      label: seat.label,
      x: seat.x,
      y: seat.y,
      status: seat.status as unknown as SharedSeatStatus,
      public: seat.isPublicListed,
    };
  }

  async updateBlueprintLayout(pgId: string, dto: UpdateBlueprintLayoutDto) {
    await this.findOneBasic(pgId);

    // Use transaction to update all layout changes atomically
    await this.prisma.$transaction(async (tx) => {
      for (const floorDto of dto.floors) {
        // Update floor label if provided
        if (floorDto.label) {
          await tx.floor.update({
            where: { id: floorDto.id },
            data: { label: floorDto.label },
          });
        }

        for (const roomDto of floorDto.rooms) {
          await tx.room.update({
            where: { id: roomDto.id },
            data: {
              x: roomDto.x,
              y: roomDto.y,
              width: roomDto.w,
              height: roomDto.h,
            },
          });

          // Note: Seat layout updates would need seat IDs to be passed
          // This is handled via a separate endpoint or by including seat updates in room DTO
        }
      }
    });

    return this.getBlueprint(pgId);
  }

  async updateSeatPositions(pgId: string, seatUpdates: { id: string; x: number; y: number }[]) {
    await this.findOneBasic(pgId);

    await this.prisma.$transaction(async (tx) => {
      for (const update of seatUpdates) {
        await tx.seat.update({
          where: { id: update.id },
          data: { x: update.x, y: update.y },
        });
      }
    });

    return this.getBlueprint(pgId);
  }

  async getDigitalTwin(pgId: string): Promise<DigitalTwinConfig | null> {
    await this.findOneBasic(pgId);

    const pg = await this.prisma.pG.findUnique({
      where: { id: pgId },
      select: { digitalTwin: true },
    });

    if (!pg || !pg.digitalTwin) {
      return null;
    }

    return pg.digitalTwin as unknown as DigitalTwinConfig;
  }

  async getPublicDigitalTwin(pgId: string) {
    await this.findOneBasic(pgId);

    const pg = await this.prisma.pG.findUnique({
      where: { id: pgId },
      select: { digitalTwin: true },
    });

    if (!pg || !pg.digitalTwin) {
      return null;
    }

    const config = pg.digitalTwin as unknown as DigitalTwinConfig;

    return this.filterForPublic(config);
  }

  private filterForPublic(config: DigitalTwinConfig) {
    const publicFloors = config.floors.map(floor => ({
      floorNumber: floor.floorNumber,
      label: floor.label,
      rooms: floor.rooms
        .filter(room => room.seats.some(s => s.isPublicListed))
        .map(room => ({
          id: room.id,
          label: room.label,
          roomType: room.roomType,
          genderRestriction: null,
          capacity: room.seats.length,
          availableSeats: room.seats.filter(s => s.status === 'VACANT').length,
          baseRent: undefined,
          hasBalcony: floor.balconies.length > 0,
          isPubliclyListed: room.seats.some(s => s.isPublicListed),
        })),
    }));

    return {
      version: config.version,
      units: config.units,
      floors: publicFloors,
    };
  }

  async saveDigitalTwin(pgId: string, dto: SaveDigitalTwinDto) {
    await this.findOneBasic(pgId);

    await this.prisma.pG.update({
      where: { id: pgId },
      data: { digitalTwin: dto.digitalTwin as any },
    });

    return this.getDigitalTwin(pgId);
  }

  async updateDigitalTwinLayout(pgId: string, dto: UpdateDigitalTwinLayoutDto) {
    await this.findOneBasic(pgId);

    const pg = await this.prisma.pG.findUnique({
      where: { id: pgId },
      select: { digitalTwin: true },
    });

    if (!pg || !pg.digitalTwin) {
      throw BusinessException.notFound(BusinessErrorCode.DIGITAL_TWIN_NOT_FOUND, 'Digital twin not found');
    }

    const config = pg.digitalTwin as unknown as DigitalTwinConfig;

    const updatedConfig = this.updateObjectTransform(config, dto.objectId, dto.transform);

    await this.prisma.pG.update({
      where: { id: pgId },
      data: { digitalTwin: updatedConfig as any },
    });

    return this.getDigitalTwin(pgId);
  }

  async updateDigitalTwinObject(pgId: string, dto: UpdateDigitalTwinObjectDto) {
    await this.findOneBasic(pgId);

    const pg = await this.prisma.pG.findUnique({
      where: { id: pgId },
      select: { digitalTwin: true },
    });

    if (!pg || !pg.digitalTwin) {
      throw BusinessException.notFound(BusinessErrorCode.DIGITAL_TWIN_NOT_FOUND, 'Digital twin not found');
    }

    const config = pg.digitalTwin as unknown as DigitalTwinConfig;

    const updatedConfig = this.updateObject(config, dto);

    await this.prisma.pG.update({
      where: { id: pgId },
      data: { digitalTwin: updatedConfig as any },
    });

    return this.getDigitalTwin(pgId);
  }

  private updateObjectTransform(config: DigitalTwinConfig, objectId: string, transform: any): DigitalTwinConfig {
    const clone = JSON.parse(JSON.stringify(config));

    const updateInObject = (obj: any): boolean => {
      if (obj.id === objectId) {
        obj.transform = transform;
        return true;
      }
      if (obj.childrenIds) {
        for (const childId of obj.childrenIds) {
          const child = this.findObjectById(clone, childId);
          if (child) {
            child.transform = transform;
            return true;
          }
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
      for (const obj of [...floor.walls, ...floor.doors, ...floor.windows, ...floor.corridors, ...floor.stairs, ...floor.lifts, ...floor.balconies, ...floor.commonAreas]) {
        if (updateInObject(obj)) return clone;
      }
    }
    for (const obj of clone.globalObjects) {
      if (updateInObject(obj)) return clone;
    }

    return clone;
  }

  private updateObject(config: DigitalTwinConfig, dto: any): DigitalTwinConfig {
    const clone = JSON.parse(JSON.stringify(config));

    const findAndUpdate = (obj: any): boolean => {
      if (obj.id === dto.objectId) {
        if (dto.transform) obj.transform = dto.transform;
        if (dto.dimensions) obj.dimensions = dto.dimensions;
        if (dto.metadata) obj.metadata = { ...obj.metadata, ...dto.metadata };
        if (dto.visible !== undefined) obj.visible = dto.visible;
        if (dto.selectable !== undefined) obj.selectable = dto.selectable;
        return true;
      }
      if (obj.childrenIds) {
        for (const childId of obj.childrenIds) {
          const child = this.findObjectById(clone, childId);
          if (child && findAndUpdate(child)) return true;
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
      for (const obj of [...floor.walls, ...floor.doors, ...floor.windows, ...floor.corridors, ...floor.stairs, ...floor.lifts, ...floor.balconies, ...floor.commonAreas]) {
        if (findAndUpdate(obj)) return clone;
      }
    }
    for (const obj of clone.globalObjects) {
      if (findAndUpdate(obj)) return clone;
    }

    return clone;
  }

  private findObjectById(config: DigitalTwinConfig, id: string): any {
    const search = (obj: any): any => {
      if (obj.id === id) return obj;
      if (obj.childrenIds) {
        for (const childId of obj.childrenIds) {
          const found = search(this.getObjectById(config, childId));
          if (found) return found;
        }
      }
      return null;
    };

    const result = search(config.building);
    if (result) return result;

    for (const floor of config.floors) {
      const r = search(floor);
      if (r) return r;
      for (const room of floor.rooms) {
        const r2 = search(room);
        if (r2) return r2;
      }
      for (const obj of [...floor.walls, ...floor.doors, ...floor.windows, ...floor.corridors, ...floor.stairs, ...floor.lifts, ...floor.balconies, ...floor.commonAreas]) {
        const r3 = search(obj);
        if (r3) return r3;
      }
    }
    for (const obj of config.globalObjects) {
      const r = search(obj);
      if (r) return r;
    }

    return null;
  }

  private getObjectById(config: DigitalTwinConfig, id: string): any {
    const search = (obj: any): any => {
      if (obj.id === id) return obj;
      if (obj.childrenIds) {
        for (const childId of obj.childrenIds) {
          const found = search(this.getObjectById(config, childId));
          if (found) return found;
        }
      }
      return null;
    };
    return search(config.building);
  }

  generateDefaultDigitalTwin(pgId: string): DigitalTwinConfig {
    return this.createDefaultDigitalTwin();
  }

  private createDefaultDigitalTwin(): DigitalTwinConfig {
    const now = new Date().toISOString();
    return {
      version: 1,
      units: 'meters',
      building: {
        id: 'building-1',
        type: 'BUILDING' as any,
        transform: {
          position: { x: 0, y: 0, z: 0 },
          rotation: { x: 0, y: 0, z: 0 },
          scale: { x: 1, y: 1, z: 1 },
        },
        dimensions: { width: 20, height: 10, depth: 20 },
        metadata: { label: 'Building' },
        childrenIds: [],
        visible: true,
        selectable: false,
      },
      floors: [],
      globalObjects: [],
      createdAt: now,
      updatedAt: now,
    };
  }
}