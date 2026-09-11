import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateJoinCodeDto } from './dto/create-join-code.dto';
import { SubmitJoinRequestDto, ReviewJoinRequestDto } from './dto/join-request.dto';
import { RedisService } from '../../redis/redis.service';
import { SeatStatusGateway } from '../../websocket/seat-status.gateway';

@Injectable()
export class MembershipService {
  constructor(
    private readonly redisService: RedisService,
    private readonly seatGateway: SeatStatusGateway,
  ) {}

  async generateJoinCode(ownerId: string, dto: CreateJoinCodeDto) {
    // TODO: Verify owner owns pgId, generate unique 6-character alphanumeric code, save to JoinCode table
    const randomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const expiresAt = new Date(Date.now() + (dto.expiresInHours || 48) * 3600 * 1000);

    return {
      id: 'mock-code-id-1',
      pgId: dto.pgId,
      code: randomCode,
      seatId: dto.seatId || null,
      expiresAt,
      status: 'UNUSED',
      createdBy: ownerId,
    };
  }

  async submitJoinRequest(tenantId: string, dto: SubmitJoinRequestDto) {
    // TODO: Verify join code validity, acquire Redis lock for seatId to prevent race conditions, create PENDING membership
    const isLocked = await this.redisService.lockSeat(dto.seatId, tenantId, 600);
    if (!isLocked) {
      throw new BadRequestException('Seat is currently locked by another prospective tenant');
    }

    // TODO: Check PG featureConfig.autoApproveJoinRequests
    const membership = {
      id: 'mock-membership-id-100',
      tenantId,
      pgId: 'mock-pg-uuid-1',
      seatId: dto.seatId,
      status: 'PENDING',
      joinCodeId: 'mock-code-id-1',
      createdAt: new Date(),
    };

    // Emit WebSocket update for seat reservation
    this.seatGateway.notifySeatStatusChange('mock-pg-uuid-1', dto.seatId, 'RESERVED', tenantId);

    return {
      message: 'Join request submitted successfully',
      membership,
    };
  }

  async reviewJoinRequest(ownerId: string, dto: ReviewJoinRequestDto) {
    // TODO: Verify owner ownership of PG, update membership status to ACTIVE or REJECTED
    const newStatus = dto.approve ? 'ACTIVE' : 'REJECTED';
    const seatStatus = dto.approve ? 'OCCUPIED' : 'VACANT';

    // TODO: Release Redis seat lock and set seat status in DB
    this.seatGateway.notifySeatStatusChange('mock-pg-uuid-1', 'seat-101-a', seatStatus);

    return {
      message: `Join request ${dto.approve ? 'approved' : 'rejected'} successfully`,
      membershipId: dto.membershipId,
      status: newStatus,
    };
  }

  async getPgMemberships(pgId: string) {
    // TODO: Query active and pending memberships for PG owner dashboard
    return [
      {
        id: 'mock-membership-id-100',
        tenantId: 'tenant-user-1',
        tenantName: 'Alex Smith',
        phone: '+919876543210',
        seatId: 'seat-101-a',
        seatLabel: '101-A',
        status: 'ACTIVE',
        joinDate: new Date(),
      },
    ];
  }
}
