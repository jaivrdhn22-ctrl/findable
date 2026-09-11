import { Test, TestingModule } from '@nestjs/testing';
import { MembershipService } from './membership.service';
import { PrismaService } from '../../prisma/prisma.service';
import { SeatStatusGateway } from '../../websocket/seat-status.gateway';
import { BusinessErrorCode, BusinessException } from '../../common/exceptions/business.exception';
import { SeatStatus, JoinCodeStatus, MembershipStatus, GenderType } from '@prisma/client';

const mockPrisma = {
  pG: {
    findUnique: jest.fn(),
  },
  joinCode: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  seat: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  membership: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
  },
  $transaction: jest.fn((fn) => fn(mockPrisma)),
};

const mockSeatGateway = {
  notifySeatStatusChange: jest.fn(),
};

describe('MembershipService', () => {
  let service: MembershipService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MembershipService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: SeatStatusGateway, useValue: mockSeatGateway },
      ],
    }).compile();

    service = module.get<MembershipService>(MembershipService);
    jest.clearAllMocks();
  });

  describe('generateJoinCode', () => {
    it('should generate join code for owned PG', async () => {
      const ownerId = 'owner-123';
      const dto = { pgId: 'pg-123', expiresInHours: 48 };

      mockPrisma.pG.findUnique.mockResolvedValue({ id: 'pg-123', ownerId });
      mockPrisma.joinCode.findUnique.mockResolvedValue(null); // unique code
      mockPrisma.joinCode.create.mockResolvedValue({
        id: 'code-123',
        code: 'ABC123DE',
        pgId: 'pg-123',
        seatId: null,
        expiresAt: new Date(),
        status: JoinCodeStatus.UNUSED,
        createdBy: ownerId,
        createdAt: new Date(),
      });

      const result = await service.generateJoinCode(ownerId, dto);

      expect(mockPrisma.joinCode.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            pgId: 'pg-123',
            status: JoinCodeStatus.UNUSED,
            createdBy: ownerId,
          }),
        }),
      );
      expect(result.code).toBeDefined();
      expect(result.code.length).toBe(8);
    });

    it('should throw FORBIDDEN_PG_ACCESS for non-owner', async () => {
      const ownerId = 'owner-123';
      const dto = { pgId: 'pg-123' };

      mockPrisma.pG.findUnique.mockResolvedValue({ id: 'pg-123', ownerId: 'other-owner' });

      await expect(service.generateJoinCode(ownerId, dto)).rejects.toThrow(BusinessException);
      await expect(service.generateJoinCode(ownerId, dto)).rejects.toMatchObject({
        code: BusinessErrorCode.FORBIDDEN_PG_ACCESS,
      });
    });

    it('should verify seat belongs to PG', async () => {
      const ownerId = 'owner-123';
      const dto = { pgId: 'pg-123', seatId: 'seat-456' };

      mockPrisma.pG.findUnique.mockResolvedValue({ id: 'pg-123', ownerId });
      mockPrisma.seat.findUnique.mockResolvedValue({
        id: 'seat-456',
        status: SeatStatus.VACANT,
        room: { floor: { pgId: 'other-pg' } },
      });

      await expect(service.generateJoinCode(ownerId, dto)).rejects.toThrow(BusinessException);
      await expect(service.generateJoinCode(ownerId, dto)).rejects.toMatchObject({
        code: BusinessErrorCode.CROSS_PG_RESOURCE_ACCESS,
      });
    });

    it('should reject if seat is not VACANT', async () => {
      const ownerId = 'owner-123';
      const dto = { pgId: 'pg-123', seatId: 'seat-456' };

      mockPrisma.pG.findUnique.mockResolvedValue({ id: 'pg-123', ownerId });
      mockPrisma.seat.findUnique.mockResolvedValue({
        id: 'seat-456',
        status: SeatStatus.OCCUPIED,
        room: { floor: { pgId: 'pg-123' } },
      });

      await expect(service.generateJoinCode(ownerId, dto)).rejects.toThrow(BusinessException);
      await expect(service.generateJoinCode(ownerId, dto)).rejects.toMatchObject({
        code: BusinessErrorCode.SEAT_NOT_AVAILABLE,
      });
    });
  });

  describe('validateJoinCode', () => {
    it('should return join code details if valid', async () => {
      const code = 'ABC123DEF';
      const joinCode = {
        id: 'code-123',
        code,
        pgId: 'pg-123',
        seatId: 'seat-456',
        expiresAt: new Date(Date.now() + 3600000),
        status: JoinCodeStatus.UNUSED,
        createdBy: 'owner-123',
        createdAt: new Date(),
        pg: { id: 'pg-123', name: 'Test PG' },
      };

      mockPrisma.joinCode.findUnique.mockResolvedValue({
        ...joinCode,
        seat: { id: 'seat-456', label: 'A', status: SeatStatus.VACANT, room: { floor: { pgId: 'pg-123' } } },
      });
      mockPrisma.seat.findUnique.mockResolvedValue({ id: 'seat-456', label: 'A', status: SeatStatus.VACANT, room: { floor: { pgId: 'pg-123' } } });

      const result = await service.validateJoinCode(code);

      expect(result.joinCode.code).toBe(code);
      expect(result.joinCode.pgName).toBe('Test PG');
      expect(result.joinCode.seatLabel).toBe('A');
    });

    it('should throw JOIN_CODE_NOT_FOUND for invalid code', async () => {
      mockPrisma.joinCode.findUnique.mockResolvedValue(null);

      await expect(service.validateJoinCode('INVALID')).rejects.toThrow(BusinessException);
      await expect(service.validateJoinCode('INVALID')).rejects.toMatchObject({
        code: BusinessErrorCode.JOIN_CODE_NOT_FOUND,
      });
    });

    it('should throw JOIN_CODE_USED for used code', async () => {
      mockPrisma.joinCode.findUnique.mockResolvedValue({
        id: 'code-123',
        status: JoinCodeStatus.USED,
      });

      await expect(service.validateJoinCode('ABC123')).rejects.toThrow(BusinessException);
      await expect(service.validateJoinCode('ABC123')).rejects.toMatchObject({
        code: BusinessErrorCode.JOIN_CODE_USED,
      });
    });

    it('should throw JOIN_CODE_EXPIRED and mark as expired', async () => {
      const expiredCode = {
        id: 'code-123',
        status: JoinCodeStatus.UNUSED,
        expiresAt: new Date(Date.now() - 1000),
      };

      mockPrisma.joinCode.findUnique.mockResolvedValue(expiredCode);
      mockPrisma.joinCode.update.mockResolvedValue({ ...expiredCode, status: JoinCodeStatus.EXPIRED });

      await expect(service.validateJoinCode('ABC123')).rejects.toThrow(BusinessException);
      await expect(service.validateJoinCode('ABC123')).rejects.toMatchObject({
        code: BusinessErrorCode.JOIN_CODE_EXPIRED,
      });
      expect(mockPrisma.joinCode.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'code-123' },
          data: { status: JoinCodeStatus.EXPIRED },
        }),
      );
    });
  });

  describe('submitJoinRequest', () => {
    it('should create membership without seat', async () => {
      const tenantId = 'tenant-123';
      const dto = { joinCode: 'VALIDCODE' };
      const joinCode = {
        id: 'code-123',
        pgId: 'pg-123',
        seatId: null,
        expiresAt: new Date(Date.now() + 3600000),
        status: JoinCodeStatus.UNUSED,
        pg: { id: 'pg-123', name: 'Test PG' },
      };
      const membership = {
        id: 'membership-123',
        tenantId,
        pgId: 'pg-123',
        seatId: null,
        status: MembershipStatus.PENDING,
        joinCodeId: 'code-123',
        createdAt: new Date(),
      };

      // Mock validateJoinCode
      mockPrisma.joinCode.findUnique
        .mockResolvedValueOnce({
          ...joinCode,
          seat: null,
        })
        .mockResolvedValueOnce({
          ...joinCode,
          seat: null,
        });

      mockPrisma.membership.create.mockResolvedValue(membership);

      const result = await service.submitJoinRequest(tenantId, dto);

      expect(mockPrisma.membership.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            tenantId,
            pgId: 'pg-123',
            seatId: null,
            status: MembershipStatus.PENDING,
          }),
        }),
      );
      expect(result.membership.seatId).toBeNull();
      expect(result.membership.status).toBe(MembershipStatus.PENDING);
    });

    it('should create membership with seat and reserve seat', async () => {
      const tenantId = 'tenant-123';
      const dto = { joinCode: 'VALIDCODE' };
      const joinCode = {
        id: 'code-123',
        pgId: 'pg-123',
        seatId: 'seat-456',
        expiresAt: new Date(Date.now() + 3600000),
        status: JoinCodeStatus.UNUSED,
        pg: { id: 'pg-123', name: 'Test PG' },
      };
      const seat = { id: 'seat-456', status: SeatStatus.VACANT, room: { floor: { pgId: 'pg-123' } } };
      const membership = {
        id: 'membership-123',
        tenantId,
        pgId: 'pg-123',
        seatId: 'seat-456',
        status: MembershipStatus.PENDING,
        joinCodeId: 'code-123',
        createdAt: new Date(),
      };

      mockPrisma.joinCode.findUnique
        .mockResolvedValueOnce({
          ...joinCode,
          seat,
        })
        .mockResolvedValueOnce({
          ...joinCode,
          seat,
        });

      mockPrisma.seat.findUnique.mockResolvedValue({ id: 'seat-456', status: SeatStatus.VACANT, room: { floor: { pgId: 'pg-123' } } });
      mockPrisma.membership.create.mockResolvedValue(membership);

      const result = await service.submitJoinRequest(tenantId, dto);

      expect(mockPrisma.seat.update).toHaveBeenCalledWith({
        where: { id: 'seat-456' },
        data: { status: SeatStatus.RESERVED },
      });
      expect(result.membership.seatId).toBe('seat-456');
    });

    it('should throw SEAT_NOT_AVAILABLE if seat is not VACANT', async () => {
      const tenantId = 'tenant-123';
      const dto = { joinCode: 'VALIDCODE' };
      const joinCode = {
        id: 'code-123',
        pgId: 'pg-123',
        seatId: 'seat-456',
        expiresAt: new Date(Date.now() + 3600000),
        status: JoinCodeStatus.UNUSED,
        pg: { id: 'pg-123', name: 'Test PG' },
      };
      const seat = { id: 'seat-456', status: SeatStatus.OCCUPIED, room: { floor: { pgId: 'pg-123' } } };

      mockPrisma.joinCode.findUnique
        .mockResolvedValueOnce({
          ...joinCode,
          seat,
        })
        .mockResolvedValueOnce({
          ...joinCode,
          seat,
        });

      mockPrisma.seat.findUnique.mockResolvedValue({ id: 'seat-456', status: SeatStatus.OCCUPIED, room: { floor: { pgId: 'pg-123' } } });

      await expect(service.submitJoinRequest(tenantId, dto)).rejects.toThrow(BusinessException);
      await expect(service.submitJoinRequest(tenantId, dto)).rejects.toMatchObject({
        code: BusinessErrorCode.SEAT_NOT_AVAILABLE,
      });
    });

    it('should throw JOIN_CODE_USED if code already used in transaction', async () => {
      const tenantId = 'tenant-123';
      const dto = { joinCode: 'VALIDCODE' };
      const joinCode = {
        id: 'code-123',
        pgId: 'pg-123',
        seatId: null,
        expiresAt: new Date(Date.now() + 3600000),
        status: JoinCodeStatus.UNUSED,
        pg: { id: 'pg-123', name: 'Test PG' },
      };

      let callCount = 0;
      mockPrisma.joinCode.findUnique.mockImplementation(() => {
        callCount++;
        if (callCount === 1) {
          return Promise.resolve({ ...joinCode, seat: null });
        }
        return Promise.resolve({ ...joinCode, status: JoinCodeStatus.USED, seat: null });
      });
      mockPrisma.seat.findUnique.mockResolvedValue(null);

      await expect(service.submitJoinRequest(tenantId, dto)).rejects.toThrow(BusinessException);
      await expect(service.submitJoinRequest(tenantId, dto)).rejects.toMatchObject({
        code: BusinessErrorCode.JOIN_CODE_USED,
      });
    });
  });

  describe('reviewJoinRequest - Approve', () => {
    it('should approve membership and set seat to OCCUPIED', async () => {
      const ownerId = 'owner-123';
      const dto = { membershipId: 'membership-123', approve: true };
      const membership = {
        id: 'membership-123',
        tenantId: 'tenant-123',
        pgId: 'pg-123',
        seatId: 'seat-456',
        status: MembershipStatus.PENDING,
        joinCodeId: 'code-123',
        pg: { id: 'pg-123', ownerId },
        seat: { id: 'seat-456', status: SeatStatus.RESERVED },
        joinCode: { id: 'code-123', status: JoinCodeStatus.UNUSED },
      };
      const updatedMembership = {
        ...membership,
        status: MembershipStatus.ACTIVE,
        joinDate: new Date(),
        seat: { id: 'seat-456', status: SeatStatus.OCCUPIED },
      };

      mockPrisma.membership.findUnique.mockResolvedValue(membership);
      mockPrisma.seat.update.mockResolvedValue({ id: 'seat-456', status: SeatStatus.OCCUPIED });
      mockPrisma.joinCode.update.mockResolvedValue({ id: 'code-123', status: JoinCodeStatus.USED });
      mockPrisma.membership.update.mockResolvedValue(updatedMembership);

      const result = await service.reviewJoinRequest(ownerId, dto);

      expect(mockPrisma.seat.update).toHaveBeenCalledWith({
        where: { id: 'seat-456' },
        data: { status: SeatStatus.OCCUPIED },
      });
      expect(mockPrisma.joinCode.update).toHaveBeenCalledWith({
        where: { id: 'code-123' },
        data: { status: JoinCodeStatus.USED },
      });
      expect(result.membership.status).toBe(MembershipStatus.ACTIVE);
      expect(result.membership.joinDate).toBeDefined();
    });

    it('should throw FORBIDDEN_PG_ACCESS for non-owner', async () => {
      const ownerId = 'owner-123';
      const dto = { membershipId: 'membership-123', approve: true };
      const membership = {
        id: 'membership-123',
        pg: { ownerId: 'other-owner' },
        status: MembershipStatus.PENDING,
      };

      mockPrisma.membership.findUnique.mockResolvedValue(membership);

      await expect(service.reviewJoinRequest(ownerId, dto)).rejects.toThrow(BusinessException);
      await expect(service.reviewJoinRequest(ownerId, dto)).rejects.toMatchObject({
        code: BusinessErrorCode.FORBIDDEN_PG_ACCESS,
      });
    });

    it('should throw MEMBERSHIP_NOT_PENDING for non-pending membership', async () => {
      const ownerId = 'owner-123';
      const dto = { membershipId: 'membership-123', approve: true };
      const membership = {
        id: 'membership-123',
        pg: { ownerId },
        status: MembershipStatus.ACTIVE,
      };

      mockPrisma.membership.findUnique.mockResolvedValue(membership);

      await expect(service.reviewJoinRequest(ownerId, dto)).rejects.toThrow(BusinessException);
      await expect(service.reviewJoinRequest(ownerId, dto)).rejects.toMatchObject({
        code: BusinessErrorCode.MEMBERSHIP_NOT_PENDING,
      });
    });

    it('should throw INVALID_SEAT_TRANSITION if seat not RESERVED', async () => {
      const ownerId = 'owner-123';
      const dto = { membershipId: 'membership-123', approve: true };
      const membership = {
        id: 'membership-123',
        pg: { ownerId },
        seatId: 'seat-456',
        status: MembershipStatus.PENDING,
        seat: { id: 'seat-456', status: SeatStatus.VACANT },
      };

      mockPrisma.membership.findUnique.mockResolvedValue(membership);

      await expect(service.reviewJoinRequest(ownerId, dto)).rejects.toThrow(BusinessException);
      await expect(service.reviewJoinRequest(ownerId, dto)).rejects.toMatchObject({
        code: BusinessErrorCode.INVALID_SEAT_TRANSITION,
      });
    });
  });

  describe('reviewJoinRequest - Reject', () => {
    it('should reject membership and set seat to VACANT', async () => {
      const ownerId = 'owner-123';
      const dto = { membershipId: 'membership-123', approve: false };
      const membership = {
        id: 'membership-123',
        tenantId: 'tenant-123',
        pgId: 'pg-123',
        seatId: 'seat-456',
        status: MembershipStatus.PENDING,
        joinCodeId: 'code-123',
        pg: { id: 'pg-123', ownerId },
        seat: { id: 'seat-456', status: SeatStatus.RESERVED },
        joinCode: { id: 'code-123', status: JoinCodeStatus.UNUSED },
      };
      const updatedMembership = {
        ...membership,
        status: MembershipStatus.REJECTED,
        seat: { id: 'seat-456', status: SeatStatus.VACANT },
      };

      mockPrisma.membership.findUnique.mockResolvedValue(membership);
      mockPrisma.seat.update.mockResolvedValue({ id: 'seat-456', status: SeatStatus.VACANT });
      mockPrisma.membership.update.mockResolvedValue(updatedMembership);

      const result = await service.reviewJoinRequest(ownerId, dto);

      expect(mockPrisma.seat.update).toHaveBeenCalledWith({
        where: { id: 'seat-456' },
        data: { status: SeatStatus.VACANT },
      });
      // Join code should NOT be marked as USED
      expect(mockPrisma.joinCode.update).not.toHaveBeenCalled();
      expect(result.membership.status).toBe(MembershipStatus.REJECTED);
    });
  });

  describe('getPgJoinRequests', () => {
    it('should return pending memberships for owned PG', async () => {
      const pgId = 'pg-123';
      const ownerId = 'owner-123';
      const memberships = [
        {
          id: 'membership-1',
          tenantId: 'tenant-1',
          tenant: { id: 'tenant-1', name: 'Tenant 1', phone: '1234567890' },
          seatId: 'seat-1',
          seat: { id: 'seat-1', label: 'A' },
          status: MembershipStatus.PENDING,
          joinCode: { id: 'code-1', code: 'CODE1', expiresAt: new Date() },
          createdAt: new Date(),
        },
      ];

      mockPrisma.pG.findUnique.mockResolvedValue({ id: pgId, ownerId });
      mockPrisma.membership.findMany.mockResolvedValue(memberships);

      const result = await service.getPgJoinRequests(pgId, ownerId);

      expect(result).toHaveLength(1);
      expect(result[0].tenantName).toBe('Tenant 1');
      expect(result[0].seatLabel).toBe('A');
      expect(result[0].joinCode?.code).toBe('CODE1');
    });

    it('should throw FORBIDDEN_PG_ACCESS for non-owner', async () => {
      mockPrisma.pG.findUnique.mockResolvedValue({ id: 'pg-123', ownerId: 'other-owner' });

      await expect(service.getPgJoinRequests('pg-123', 'owner-123')).rejects.toThrow(BusinessException);
      await expect(service.getPgJoinRequests('pg-123', 'owner-123')).rejects.toMatchObject({
        code: BusinessErrorCode.FORBIDDEN_PG_ACCESS,
      });
    });
  });
});