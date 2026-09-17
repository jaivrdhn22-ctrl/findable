import { Test, TestingModule } from '@nestjs/testing';
import { SeatStatus, MembershipStatus, RoomType, GenderType } from '@prisma/client';
import { PgStructureService } from './pg-structure.service';
import { LayoutService } from './layout/layout.service';
import { PrismaService } from '../../prisma/prisma.service';
import { BusinessErrorCode } from '../../common/exceptions/business.exception';

const mockPrisma = {
  pG: { create: jest.fn(), findUnique: jest.fn() },
  floor: { create: jest.fn(), findMany: jest.fn(), update: jest.fn() },
  room: { create: jest.fn() },
  seat: { create: jest.fn(), findUnique: jest.fn() },
  $transaction: jest.fn((fn) => fn(mockPrisma)),
};

const mockLayoutService = {
  applyAutoLayout: jest.fn(),
};

describe('PgStructureService', () => {
  let service: PgStructureService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PgStructureService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: LayoutService, useValue: mockLayoutService },
      ],
    }).compile();
    service = module.get(PgStructureService);
  });

  describe('createPgSetup', () => {
    it('creates PG with floors, rooms, and beds in transaction', async () => {
      mockPrisma.pG.create.mockResolvedValue({ id: 'pg-1' });
      mockPrisma.floor.create.mockResolvedValue({ id: 'floor-1' });
      mockPrisma.room.create.mockResolvedValue({ id: 'room-1' });
      mockPrisma.seat.create.mockResolvedValue({ id: 'bed-1' });
      mockPrisma.pG.findUnique.mockResolvedValue({ id: 'pg-1', floors: [] });
      mockLayoutService.applyAutoLayout.mockResolvedValue({ pgId: 'pg-1', floors: [] });

      const result = await service.createPgSetup('owner-1', {
        pg: {
          name: 'Sunrise PG',
          address: 'MG Road',
          lat: 12,
          lng: 77,
          genderType: GenderType.BOYS,
          amenities: [],
          coverPhotos: [],
        },
        floors: [{
          floorNumber: 1,
          label: 'Floor 1',
          rooms: [{
            roomNumber: '101',
            roomType: RoomType.DOUBLE,
            baseRent: 8000,
            beds: [{ label: 'Bed 1' }, { label: 'Bed 2' }],
          }],
        }],
      });

      expect(mockPrisma.pG.create).toHaveBeenCalled();
      expect(mockPrisma.floor.create).toHaveBeenCalled();
      expect(mockPrisma.room.create).toHaveBeenCalled();
      expect(mockPrisma.seat.create).toHaveBeenCalledTimes(2);
      expect(mockLayoutService.applyAutoLayout).toHaveBeenCalledWith('pg-1');
      expect(result).toBeDefined();
    });
  });

  describe('assertSeatDeletable', () => {
    it('blocks deletion of occupied beds', async () => {
      mockPrisma.seat.findUnique.mockResolvedValue({
        id: 'bed-1',
        status: SeatStatus.OCCUPIED,
        memberships: [],
      });

      await expect(service.assertSeatDeletable('bed-1')).rejects.toMatchObject({
        code: BusinessErrorCode.SEAT_DELETE_BLOCKED,
      });
    });

    it('blocks deletion when active membership exists', async () => {
      mockPrisma.seat.findUnique.mockResolvedValue({
        id: 'bed-1',
        status: SeatStatus.VACANT,
        memberships: [{ status: MembershipStatus.ACTIVE }],
      });

      await expect(service.assertSeatDeletable('bed-1')).rejects.toMatchObject({
        code: BusinessErrorCode.SEAT_DELETE_BLOCKED,
      });
    });
  });

  describe('validateSeatStatusChange', () => {
    it('rejects manual occupancy changes', () => {
      expect(() => service.validateSeatStatusChange(SeatStatus.VACANT, SeatStatus.OCCUPIED)).toThrow();
    });
  });
});
