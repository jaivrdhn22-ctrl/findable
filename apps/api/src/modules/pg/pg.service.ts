import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePgDto } from './dto/create-pg.dto';
import { UpdatePgDto } from './dto/update-pg.dto';
import { CreateFloorDto } from './dto/create-floor.dto';
import { UpdateFloorDto } from './dto/update-floor.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { CreateSeatDto } from './dto/create-seat.dto';
import { UpdateSeatDto } from './dto/update-seat.dto';
import { SaveBlueprintDto, UpdateBlueprintLayoutDto } from './dto/blueprint.dto';
import { BusinessErrorCode, BusinessException } from '../../common/exceptions/business.exception';
import { SeatStatus as PrismaSeatStatus, Floor, Room, Seat, PG } from '@prisma/client';
import { BlueprintData, BlueprintFloor, BlueprintRoom, BlueprintSeat, SeatStatus as SharedSeatStatus, RoomType as SharedRoomType } from '@findable/shared-types';

@Injectable()
export class PgService {
  constructor(private readonly prisma: PrismaService) {}

  async create(ownerId: string, dto: CreatePgDto) {
    return this.prisma.pG.create({
      data: {
        ownerId,
        name: dto.name,
        address: dto.address,
        lat: dto.lat,
        lng: dto.lng,
        genderType: dto.genderType,
        amenities: dto.amenities,
        coverPhotos: dto.coverPhotos,
        featureConfig: dto.featureConfig || {
          enableNotices: true,
          enableUtilityBilling: true,
          enablePublicDiscovery: true,
          enableOnlinePayments: false,
          autoApproveJoinRequests: false,
        },
      },
    });
  }

  async findAll(ownerId?: string) {
    const where = ownerId ? { ownerId } : {};
    return this.prisma.pG.findMany({
      where,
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
      orderBy: { createdAt: 'desc' },
    });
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

    return pg;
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
        address: dto.address,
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

    return this.prisma.floor.findMany({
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

    return this.prisma.room.create({
      data: {
        floorId,
        roomNumber: dto.roomNumber,
        roomType: dto.roomType,
        genderRestriction: dto.genderRestriction,
        baseRent: dto.baseRent,
        x: dto.x,
        y: dto.y,
        width: dto.width,
        height: dto.height,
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

    return this.prisma.room.update({
      where: { id: roomId },
      data: {
        roomNumber: dto.roomNumber,
        roomType: dto.roomType,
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

    await this.prisma.room.delete({
      where: { id: roomId },
    });

    return { message: 'Room deleted successfully' };
  }

  // Seat CRUD
  async createSeat(pgId: string, floorId: string, roomId: string, dto: CreateSeatDto) {
    await this.getRoom(pgId, floorId, roomId);

    const existingSeat = await this.prisma.seat.findFirst({
      where: { roomId, label: dto.label },
    });

    if (existingSeat) {
      throw BusinessException.conflict(BusinessErrorCode.DUPLICATE_SEAT_LABEL, 'Seat label already exists in this room');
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
    await this.getSeat(pgId, floorId, roomId, seatId);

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

    await this.prisma.seat.delete({
      where: { id: seatId },
    });

    return { message: 'Seat deleted successfully' };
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
}