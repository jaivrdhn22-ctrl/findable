import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { BusinessErrorCode, BusinessException } from '../../../common/exceptions/business.exception';
import { layoutPgFloors } from './auto-layout.engine';
import { UpdatePgLayoutDto } from '../dto/layout.dto';

@Injectable()
export class LayoutService {
  constructor(private readonly prisma: PrismaService) {}

  async getLayout(pgId: string) {
    const pg = await this.prisma.pG.findUnique({
      where: { id: pgId },
      include: {
        floors: {
          orderBy: { floorNumber: 'asc' },
          include: {
            rooms: {
              orderBy: { roomNumber: 'asc' },
              include: {
                seats: { orderBy: { label: 'asc' } },
              },
            },
          },
        },
      },
    });

    if (!pg) {
      throw BusinessException.notFound(BusinessErrorCode.PG_NOT_FOUND, 'PG');
    }

    return {
      pgId: pg.id,
      floors: pg.floors.map((floor) => ({
        id: floor.id,
        floorNumber: floor.floorNumber,
        label: floor.label,
        rooms: floor.rooms.map((room) => ({
          id: room.id,
          roomNumber: room.roomNumber,
          roomType: room.roomType,
          capacity: room.capacity,
          x: room.x,
          y: room.y,
          width: room.width,
          height: room.height,
          beds: room.seats.map((seat) => ({
            id: seat.id,
            label: seat.label,
            status: seat.status,
            x: seat.x,
            y: seat.y,
          })),
        })),
      })),
    };
  }

  async updateLayout(pgId: string, dto: UpdatePgLayoutDto) {
    await this.ensurePgExists(pgId);

    await this.prisma.$transaction(async (tx) => {
      for (const floor of dto.floors) {
        for (const room of floor.rooms) {
          await tx.room.update({
            where: { id: room.id },
            data: {
              x: room.x,
              y: room.y,
              width: room.width,
              height: room.height,
            },
          });

          if (room.beds) {
            for (const bed of room.beds) {
              await tx.seat.update({
                where: { id: bed.id },
                data: { x: bed.x, y: bed.y },
              });
            }
          }
        }
      }
    });

    return this.getLayout(pgId);
  }

  async applyAutoLayout(pgId: string) {
    const pg = await this.prisma.pG.findUnique({
      where: { id: pgId },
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

    if (!pg) {
      throw BusinessException.notFound(BusinessErrorCode.PG_NOT_FOUND, 'PG');
    }

    const layout = layoutPgFloors(
      pg.floors.map((floor) => ({
        floorId: floor.id,
        rooms: floor.rooms.map((room) => ({
          id: room.id,
          roomType: room.roomType,
          capacity: room.capacity,
          bedCount: room.seats.length,
        })),
      })),
    );

    await this.prisma.$transaction(async (tx) => {
      for (const floorLayout of layout) {
        for (const roomLayout of floorLayout.rooms) {
          await tx.room.update({
            where: { id: roomLayout.id },
            data: {
              x: roomLayout.x,
              y: roomLayout.y,
              width: roomLayout.width,
              height: roomLayout.height,
            },
          });

          const floor = pg.floors.find((f) => f.id === floorLayout.floorId);
          const room = floor?.rooms.find((r) => r.id === roomLayout.id);
          if (!room) continue;

          const sortedSeats = [...room.seats].sort((a, b) => a.label.localeCompare(b.label));
          for (let i = 0; i < sortedSeats.length; i++) {
            const bedPos = roomLayout.beds[i];
            if (!bedPos) break;
            await tx.seat.update({
              where: { id: sortedSeats[i].id },
              data: { x: bedPos.x, y: bedPos.y },
            });
          }
        }
      }
    });

    return this.getLayout(pgId);
  }

  private async ensurePgExists(pgId: string) {
    const pg = await this.prisma.pG.findUnique({ where: { id: pgId }, select: { id: true } });
    if (!pg) {
      throw BusinessException.notFound(BusinessErrorCode.PG_NOT_FOUND, 'PG');
    }
  }
}
