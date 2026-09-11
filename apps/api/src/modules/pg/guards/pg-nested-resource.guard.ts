import { Injectable, CanActivate, ExecutionContext, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class PgNestedResourceGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || user.role !== Role.OWNER) {
      throw new ForbiddenException('Only PG Owners are authorized to perform this operation');
    }

    const pgId = request.params.pgId;
    if (!pgId) {
      throw new ForbiddenException('PG ID is required');
    }

    const pg = await this.prisma.pG.findUnique({
      where: { id: pgId },
      select: { ownerId: true },
    });

    if (!pg) {
      throw new NotFoundException('PG not found');
    }

    if (pg.ownerId !== user.id) {
      throw new ForbiddenException('You do not own this PG');
    }

    // Verify floor belongs to PG
    const floorId = request.params.floorId;
    if (floorId) {
      const floor = await this.prisma.floor.findUnique({
        where: { id: floorId },
        select: { pgId: true },
      });

      if (!floor) {
        throw new NotFoundException('Floor not found');
      }

      if (floor.pgId !== pgId) {
        throw new ForbiddenException('Floor does not belong to this PG');
      }
    }

    // Verify room belongs to floor and PG
    const roomId = request.params.roomId;
    if (roomId) {
      const room = await this.prisma.room.findUnique({
        where: { id: roomId },
        select: { floorId: true },
      });

      if (!room) {
        throw new NotFoundException('Room not found');
      }

      if (floorId && room.floorId !== floorId) {
        throw new ForbiddenException('Room does not belong to this floor');
      }

      const floor = await this.prisma.floor.findUnique({
        where: { id: room.floorId },
        select: { pgId: true },
      });

      if (!floor || floor.pgId !== pgId) {
        throw new ForbiddenException('Room does not belong to this PG');
      }
    }

    // Verify seat belongs to room, floor, and PG
    const seatId = request.params.seatId;
    if (seatId) {
      const seat = await this.prisma.seat.findUnique({
        where: { id: seatId },
        select: { roomId: true },
      });

      if (!seat) {
        throw new NotFoundException('Seat not found');
      }

      if (roomId && seat.roomId !== roomId) {
        throw new ForbiddenException('Seat does not belong to this room');
      }

      const room = await this.prisma.room.findUnique({
        where: { id: seat.roomId },
        select: { floorId: true },
      });

      if (!room) {
        throw new NotFoundException('Room not found');
      }

      const floor = await this.prisma.floor.findUnique({
        where: { id: room.floorId },
        select: { pgId: true },
      });

      if (!floor || floor.pgId !== pgId) {
        throw new ForbiddenException('Seat does not belong to this PG');
      }
    }

    return true;
  }
}