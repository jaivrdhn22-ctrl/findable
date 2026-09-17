import { Injectable } from '@nestjs/common';
import { MembershipStatus, SeatStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { BusinessErrorCode, BusinessException } from '../../common/exceptions/business.exception';
import { CreatePgSetupDto } from './dto/pg-setup.dto';
import { defaultCapacityForRoomType } from './domain/room-capacity';
import { LayoutService } from './layout/layout.service';

@Injectable()
export class PgStructureService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly layoutService: LayoutService,
  ) {}

  async createPgSetup(ownerId: string, dto: CreatePgSetupDto) {
    const pg = await this.prisma.$transaction(async (tx) => {
      const createdPg = await tx.pG.create({
        data: {
          ownerId,
          name: dto.pg.name,
          description: dto.pg.description,
          address: dto.pg.address,
          contactPhone: dto.pg.contactPhone,
          contactEmail: dto.pg.contactEmail,
          pgType: dto.pg.pgType ?? 'OTHER',
          securityDepositDefault: dto.pg.securityDepositDefault,
          lat: dto.pg.lat,
          lng: dto.pg.lng,
          genderType: dto.pg.genderType,
          amenities: dto.pg.amenities,
          coverPhotos: dto.pg.coverPhotos,
          featureConfig: {
            enableNotices: true,
            enableUtilityBilling: true,
            enablePublicDiscovery: false,
            enableOnlinePayments: false,
            autoApproveJoinRequests: false,
          },
        },
      });

      for (const floorDto of dto.floors) {
        const floor = await tx.floor.create({
          data: {
            pgId: createdPg.id,
            floorNumber: floorDto.floorNumber,
            label: floorDto.label,
          },
        });

        for (const roomDto of floorDto.rooms) {
          const capacity = defaultCapacityForRoomType(roomDto.roomType, roomDto.capacity);
          if (roomDto.beds.length > capacity) {
            throw BusinessException.conflict(
              BusinessErrorCode.CAPACITY_EXCEEDED,
              `Room ${roomDto.roomNumber} cannot have more than ${capacity} beds`,
            );
          }

          const room = await tx.room.create({
            data: {
              floorId: floor.id,
              roomNumber: roomDto.roomNumber,
              roomType: roomDto.roomType,
              capacity,
              genderRestriction: roomDto.genderRestriction,
              baseRent: roomDto.baseRent,
              x: 0,
              y: 0,
              width: 100,
              height: 80,
            },
          });

          for (const bedDto of roomDto.beds) {
            await tx.seat.create({
              data: {
                roomId: room.id,
                label: bedDto.label,
                x: 0,
                y: 0,
                status: SeatStatus.VACANT,
              },
            });
          }
        }
      }

      return createdPg;
    });

    if (dto.applyAutoLayout !== false) {
      await this.layoutService.applyAutoLayout(pg.id);
    }

    return this.prisma.pG.findUnique({
      where: { id: pg.id },
      include: {
        floors: {
          orderBy: { floorNumber: 'asc' },
          include: {
            rooms: {
              orderBy: { roomNumber: 'asc' },
              include: { seats: { orderBy: { label: 'asc' } } },
            },
          },
        },
      },
    });
  }

  async reorderFloors(pgId: string, items: { id: string; floorNumber: number }[]) {
    await this.ensurePgExists(pgId);

    await this.prisma.$transaction(async (tx) => {
      const floors = await tx.floor.findMany({ where: { pgId } });
      const floorIds = new Set(floors.map((f) => f.id));
      for (const item of items) {
        if (!floorIds.has(item.id)) {
          throw BusinessException.badRequest(BusinessErrorCode.FLOOR_NOT_FOUND, 'Invalid floor in reorder payload');
        }
      }

      const tempBase = 10000;
      for (let i = 0; i < items.length; i++) {
        await tx.floor.update({
          where: { id: items[i].id },
          data: { floorNumber: tempBase + i },
        });
      }

      for (const item of items) {
        await tx.floor.update({
          where: { id: item.id },
          data: { floorNumber: item.floorNumber },
        });
      }
    });

    return this.prisma.floor.findMany({
      where: { pgId },
      orderBy: { floorNumber: 'asc' },
      include: {
        rooms: { include: { seats: true } },
      },
    });
  }

  async assertSeatDeletable(seatId: string) {
    const seat = await this.prisma.seat.findUnique({
      where: { id: seatId },
      include: {
        memberships: {
          where: { status: { in: [MembershipStatus.ACTIVE, MembershipStatus.PENDING] } },
        },
      },
    });

    if (!seat) {
      throw BusinessException.notFound(BusinessErrorCode.SEAT_NOT_FOUND, 'Bed');
    }

    if (seat.status === SeatStatus.OCCUPIED || seat.status === SeatStatus.RESERVED) {
      throw BusinessException.conflict(
        BusinessErrorCode.SEAT_DELETE_BLOCKED,
        'Cannot delete a bed that is occupied or reserved',
      );
    }

    if (seat.memberships.length > 0) {
      throw BusinessException.conflict(
        BusinessErrorCode.SEAT_DELETE_BLOCKED,
        'Cannot delete a bed with an active or pending tenant assignment',
      );
    }
  }

  async assertRoomDeletable(roomId: string) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: { seats: true },
    });

    if (!room) {
      throw BusinessException.notFound(BusinessErrorCode.ROOM_NOT_FOUND, 'Room');
    }

    for (const seat of room.seats) {
      await this.assertSeatDeletable(seat.id);
    }
  }

  async assertFloorDeletable(floorId: string) {
    const floor = await this.prisma.floor.findUnique({
      where: { id: floorId },
      include: { rooms: true },
    });

    if (!floor) {
      throw BusinessException.notFound(BusinessErrorCode.FLOOR_NOT_FOUND, 'Floor');
    }

    for (const room of floor.rooms) {
      await this.assertRoomDeletable(room.id);
    }
  }

  validateSeatStatusChange(currentStatus: SeatStatus, nextStatus?: SeatStatus) {
    if (nextStatus === undefined) return;

    if (nextStatus === SeatStatus.OCCUPIED) {
      throw BusinessException.badRequest(
        BusinessErrorCode.INVALID_SEAT_TRANSITION,
        'Bed occupancy is managed by tenant assignments, not manual updates',
      );
    }

    if (currentStatus === SeatStatus.OCCUPIED) {
      throw BusinessException.badRequest(
        BusinessErrorCode.INVALID_SEAT_TRANSITION,
        'Cannot change status of an occupied bed manually',
      );
    }
  }

  private async ensurePgExists(pgId: string) {
    const pg = await this.prisma.pG.findUnique({ where: { id: pgId }, select: { id: true } });
    if (!pg) {
      throw BusinessException.notFound(BusinessErrorCode.PG_NOT_FOUND, 'PG');
    }
  }
}
