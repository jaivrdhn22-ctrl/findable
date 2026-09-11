import { Injectable, NotFoundException, ForbiddenException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateJoinCodeDto } from './dto/create-join-code.dto';
import { SubmitJoinRequestDto, ReviewJoinRequestDto } from './dto/join-request.dto';
import { BusinessErrorCode, BusinessException } from '../../common/exceptions/business.exception';
import { SeatStatus, JoinCodeStatus, MembershipStatus, PG, JoinCode, Seat, Room, Floor } from '@prisma/client';
import { SeatStatusGateway } from '../../websocket/seat-status.gateway';

@Injectable()
export class MembershipService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly seatGateway: SeatStatusGateway,
  ) {}

  private generateRandomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  async generateJoinCode(ownerId: string, dto: CreateJoinCodeDto) {
    // Verify PG ownership
    const pg = await this.prisma.pG.findUnique({
      where: { id: dto.pgId },
      select: { ownerId: true },
    });

    if (!pg) {
      throw BusinessException.notFound(BusinessErrorCode.PG_NOT_FOUND, 'PG');
    }

    if (pg.ownerId !== ownerId) {
      throw BusinessException.forbidden(BusinessErrorCode.FORBIDDEN_PG_ACCESS, 'You do not own this PG');
    }

    // Verify seat belongs to PG if provided
    if (dto.seatId) {
      const seat = await this.prisma.seat.findUnique({
        where: { id: dto.seatId },
        include: {
          room: {
            include: {
              floor: true,
            },
          },
        },
      });

      if (!seat) {
        throw BusinessException.notFound(BusinessErrorCode.SEAT_NOT_FOUND, 'Seat');
      }

      if (seat.room.floor.pgId !== dto.pgId) {
        throw BusinessException.forbidden(BusinessErrorCode.CROSS_PG_RESOURCE_ACCESS, 'Seat does not belong to this PG');
      }

      if (seat.status !== SeatStatus.VACANT) {
        throw BusinessException.conflict(BusinessErrorCode.SEAT_NOT_AVAILABLE, 'Seat is not available for join code');
      }
    }

    // Generate unique code
    let code: string;
    let isUnique = false;
    let attempts = 0;
    const maxAttempts = 10;

    while (!isUnique && attempts < maxAttempts) {
      code = this.generateRandomCode();
      const existing = await this.prisma.joinCode.findUnique({
        where: { code },
      });
      if (!existing) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      throw new ConflictException('Unable to generate unique join code, please try again');
    }

    const expiresAt = new Date(Date.now() + (dto.expiresInHours || 48) * 3600 * 1000);

    const joinCode = await this.prisma.joinCode.create({
      data: {
        pgId: dto.pgId,
        code: code!,
        seatId: dto.seatId || null,
        expiresAt,
        status: JoinCodeStatus.UNUSED,
        createdBy: ownerId,
      },
    });

    return joinCode;
  }

  async validateJoinCode(code: string) {
    const joinCode = await this.prisma.joinCode.findUnique({
      where: { code },
      include: {
        pg: true,
      },
    });

    // Manually fetch seat with room and floor if seat exists
    let seatWithRelations = null;
    if (joinCode?.seatId) {
      seatWithRelations = await this.prisma.seat.findUnique({
        where: { id: joinCode.seatId },
        include: {
          room: {
            include: {
              floor: true,
            },
          },
        },
      });
    }

    const joinCodeWithSeat = joinCode ? { ...joinCode, seat: seatWithRelations } : null;

    if (!joinCodeWithSeat) {
      throw BusinessException.notFound(BusinessErrorCode.JOIN_CODE_NOT_FOUND, 'Join code');
    }

    if (joinCodeWithSeat.status === JoinCodeStatus.USED) {
      throw BusinessException.conflict(BusinessErrorCode.JOIN_CODE_USED, 'Join code has already been used');
    }

    if (joinCodeWithSeat.status === JoinCodeStatus.EXPIRED || new Date() > joinCodeWithSeat.expiresAt) {
      // Mark as expired if not already
      if (joinCodeWithSeat.status !== JoinCodeStatus.EXPIRED) {
        await this.prisma.joinCode.update({
          where: { id: joinCodeWithSeat.id },
          data: { status: JoinCodeStatus.EXPIRED },
        });
      }
      throw BusinessException.conflict(BusinessErrorCode.JOIN_CODE_EXPIRED, 'Join code has expired');
    }

    if (joinCodeWithSeat.status !== JoinCodeStatus.UNUSED) {
      throw BusinessException.conflict(BusinessErrorCode.JOIN_CODE_USED, 'Join code is no longer valid');
    }

    // Verify PG exists
    if (!joinCodeWithSeat.pg) {
      throw BusinessException.notFound(BusinessErrorCode.PG_NOT_FOUND, 'PG');
    }

    // Verify seat if attached
    if (joinCodeWithSeat.seatId && joinCodeWithSeat.seat) {
      if (joinCodeWithSeat.seat.room.floor.pgId !== joinCodeWithSeat.pgId) {
        throw BusinessException.forbidden(BusinessErrorCode.CROSS_PG_RESOURCE_ACCESS, 'Seat does not belong to this PG');
      }

      if (joinCodeWithSeat.seat.status !== SeatStatus.VACANT) {
        throw BusinessException.conflict(BusinessErrorCode.SEAT_NOT_AVAILABLE, 'Seat is no longer available');
      }
    }

    return {
      joinCode: {
        id: joinCodeWithSeat.id,
        code: joinCodeWithSeat.code,
        pgId: joinCodeWithSeat.pgId,
        pgName: joinCodeWithSeat.pg.name,
        seatId: joinCodeWithSeat.seatId,
        seatLabel: joinCodeWithSeat.seat?.label || null,
        expiresAt: joinCodeWithSeat.expiresAt,
        status: joinCodeWithSeat.status,
      },
    };
  }

  async submitJoinRequest(tenantId: string, dto: SubmitJoinRequestDto) {
    // Validate join code first
    const validation = await this.validateJoinCode(dto.joinCode);
    const { joinCode } = validation;

    // Use transaction to prevent race conditions
    return this.prisma.$transaction(async (tx) => {
      // Re-check join code status within transaction
      const freshJoinCode = await tx.joinCode.findUnique({
        where: { id: joinCode.id },
        include: {},
      });

      // Manually fetch seat with room and floor if seat exists
      let freshSeatWithRelations = null;
      if (freshJoinCode?.seatId) {
        freshSeatWithRelations = await tx.seat.findUnique({
          where: { id: freshJoinCode.seatId },
          include: {
            room: {
              include: {
                floor: true,
              },
            },
          },
        });
      }

      const freshJoinCodeWithSeat = freshJoinCode ? { ...freshJoinCode, seat: freshSeatWithRelations } : null;

      if (!freshJoinCodeWithSeat || freshJoinCodeWithSeat.status !== JoinCodeStatus.UNUSED) {
        throw BusinessException.conflict(BusinessErrorCode.JOIN_CODE_USED, 'Join code is no longer valid');
      }

      if (new Date() > freshJoinCodeWithSeat.expiresAt) {
        await tx.joinCode.update({
          where: { id: freshJoinCodeWithSeat.id },
          data: { status: JoinCodeStatus.EXPIRED },
        });
        throw BusinessException.conflict(BusinessErrorCode.JOIN_CODE_EXPIRED, 'Join code has expired');
      }

      // Check seat availability if seat is attached
      if (freshJoinCodeWithSeat.seatId && freshJoinCodeWithSeat.seat) {
        const seat = await tx.seat.findUnique({
          where: { id: freshJoinCodeWithSeat.seatId },
        });

        if (!seat || seat.status !== SeatStatus.VACANT) {
          throw BusinessException.conflict(BusinessErrorCode.SEAT_NOT_AVAILABLE, 'Seat is no longer available');
        }

        // Reserve the seat
        await tx.seat.update({
          where: { id: freshJoinCodeWithSeat.seatId },
          data: { status: SeatStatus.RESERVED },
        });

        // Notify via WebSocket
        this.seatGateway.notifySeatStatusChange(freshJoinCodeWithSeat.pgId, freshJoinCodeWithSeat.seatId, SeatStatus.RESERVED, tenantId);
      }

      // Create membership
      const membership = await tx.membership.create({
        data: {
          tenantId,
          pgId: freshJoinCode.pgId,
          seatId: freshJoinCode.seatId || null,
          status: MembershipStatus.PENDING,
          joinCodeId: freshJoinCode.id,
        },
        include: {
          seat: true,
          pg: true,
        },
      });

      return {
        message: 'Join request submitted successfully',
        membership: {
          id: membership.id,
          tenantId: membership.tenantId,
          pgId: membership.pgId,
          seatId: membership.seatId,
          status: membership.status,
          joinCodeId: membership.joinCodeId,
          createdAt: membership.createdAt,
        },
      };
    });
  }

  async reviewJoinRequest(ownerId: string, dto: ReviewJoinRequestDto) {
    return this.prisma.$transaction(async (tx) => {
      // Get membership with relations
      const membership = await tx.membership.findUnique({
        where: { id: dto.membershipId },
        include: {
          pg: true,
          seat: true,
          joinCode: true,
        },
      }) as (typeof membership & { pg: PG | null; seat: Seat | null; joinCode: JoinCode | null }) | null;

      if (!membership) {
        throw BusinessException.notFound(BusinessErrorCode.MEMBERSHIP_NOT_FOUND, 'Membership');
      }

      // Verify ownership
      if (membership.pg.ownerId !== ownerId) {
        throw BusinessException.forbidden(BusinessErrorCode.FORBIDDEN_PG_ACCESS, 'You do not own this PG');
      }

      // Verify membership is pending
      if (membership.status !== MembershipStatus.PENDING) {
        throw BusinessException.conflict(BusinessErrorCode.MEMBERSHIP_NOT_PENDING, 'Membership is not in pending state');
      }

      if (dto.approve) {
        // APPROVE: PENDING -> ACTIVE
        // If seat exists: RESERVED -> OCCUPIED
        // If join code exists: UNUSED -> USED
        // Set joinDate

        if (membership.seatId && membership.seat) {
          if (membership.seat.status !== SeatStatus.RESERVED) {
            throw BusinessException.conflict(BusinessErrorCode.INVALID_SEAT_TRANSITION, 'Seat is not in reserved state');
          }

          await tx.seat.update({
            where: { id: membership.seatId },
            data: { status: SeatStatus.OCCUPIED },
          });

          this.seatGateway.notifySeatStatusChange(membership.pgId, membership.seatId, SeatStatus.OCCUPIED, membership.tenantId);
        }

        if (membership.joinCodeId && membership.joinCode) {
          await tx.joinCode.update({
            where: { id: membership.joinCodeId },
            data: { status: JoinCodeStatus.USED },
          });
        }

        const updatedMembership = await tx.membership.update({
          where: { id: dto.membershipId },
          data: {
            status: MembershipStatus.ACTIVE,
            joinDate: new Date(),
          },
          include: {
            seat: true,
            pg: true,
          },
        });

        return {
          message: 'Join request approved successfully',
          membership: {
            id: updatedMembership.id,
            tenantId: updatedMembership.tenantId,
            pgId: updatedMembership.pgId,
            seatId: updatedMembership.seatId,
            status: updatedMembership.status,
            joinDate: updatedMembership.joinDate,
            createdAt: updatedMembership.createdAt,
          },
        };
      } else {
        // REJECT: PENDING -> REJECTED
        // If seat exists: RESERVED -> VACANT
        // Join code remains UNUSED (can be used by another tenant)

        if (membership.seatId && membership.seat) {
          if (membership.seat.status !== SeatStatus.RESERVED) {
            throw BusinessException.conflict(BusinessErrorCode.INVALID_SEAT_TRANSITION, 'Seat is not in reserved state');
          }

          await tx.seat.update({
            where: { id: membership.seatId },
            data: { status: SeatStatus.VACANT },
          });

          this.seatGateway.notifySeatStatusChange(membership.pgId, membership.seatId, SeatStatus.VACANT);
        }

        // Do NOT mark join code as USED - it remains UNUSED for another tenant

        const updatedMembership = await tx.membership.update({
          where: { id: dto.membershipId },
          data: {
            status: MembershipStatus.REJECTED,
          },
          include: {
            seat: true,
            pg: true,
          },
        });

        return {
          message: 'Join request rejected successfully',
          membership: {
            id: updatedMembership.id,
            tenantId: updatedMembership.tenantId,
            pgId: updatedMembership.pgId,
            seatId: updatedMembership.seatId,
            status: updatedMembership.status,
            createdAt: updatedMembership.createdAt,
          },
        };
      }
    });
  }

  async getPgJoinRequests(pgId: string, ownerId: string) {
    // Verify ownership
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

    const memberships = await this.prisma.membership.findMany({
      where: {
        pgId,
        status: MembershipStatus.PENDING,
      },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        seat: {
          select: {
            id: true,
            label: true,
          },
        },
        joinCode: {
          select: {
            id: true,
            code: true,
            expiresAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return memberships.map((m) => ({
      id: m.id,
      tenantId: m.tenantId,
      tenantName: m.tenant.name,
      tenantPhone: m.tenant.phone,
      seatId: m.seatId,
      seatLabel: m.seat?.label || null,
      status: m.status,
      joinCode: m.joinCode
        ? {
            id: m.joinCode.id,
            code: m.joinCode.code,
            expiresAt: m.joinCode.expiresAt,
          }
        : null,
      createdAt: m.createdAt,
    }));
  }

  async getMembership(membershipId: string) {
    const membership = await this.prisma.membership.findUnique({
      where: { id: membershipId },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        pg: true,
        seat: {
          include: {
            room: {
              include: {
                floor: true,
              },
            },
          },
        },
        joinCode: true,
      },
    });

    if (!membership) {
      throw BusinessException.notFound(BusinessErrorCode.MEMBERSHIP_NOT_FOUND, 'Membership');
    }

    return membership;
  }

  async getMyMemberships(tenantId: string) {
    const memberships = await this.prisma.membership.findMany({
      where: { tenantId },
      include: {
        pg: true,
        seat: {
          include: {
            room: {
              include: {
                floor: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return memberships;
  }
}