import { Test, TestingModule } from '@nestjs/testing';
import { PgService } from './pg.service';
import { PgStructureService } from './pg-structure.service';
import { PrismaService } from '../../prisma/prisma.service';
import { BusinessErrorCode, BusinessException } from '../../common/exceptions/business.exception';
import { GenderType, RoomType, SeatStatus } from '@prisma/client';

const mockPrisma = {
  pG: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  floor: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  room: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  seat: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  $transaction: jest.fn((fn) => fn(mockPrisma)),
};

const mockStructureService = {
  assertFloorDeletable: jest.fn(),
  assertRoomDeletable: jest.fn(),
  assertSeatDeletable: jest.fn(),
  validateSeatStatusChange: jest.fn(),
};

describe('PgService', () => {
  let service: PgService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PgService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: PgStructureService, useValue: mockStructureService },
      ],
    }).compile();

    service = module.get<PgService>(PgService);
    jest.clearAllMocks();
  });

  describe('PG CRUD', () => {
    it('should create a PG with ownerId', async () => {
      const createPgDto = {
        name: 'Test PG',
        address: '123 Test St',
        lat: 12.9716,
        lng: 77.5946,
        genderType: GenderType.BOYS,
        amenities: ['WiFi', 'AC'],
        coverPhotos: ['photo1.jpg'],
      };
      const ownerId = 'owner-123';
      const expectedPg = { id: 'pg-123', ...createPgDto, ownerId };

      mockPrisma.pG.create.mockResolvedValue(expectedPg);

      const result = await service.create(ownerId, createPgDto);

      expect(mockPrisma.pG.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          ownerId,
          ...createPgDto,
        }),
      });
      expect(result).toEqual(expectedPg);
    });

    it('should find all PGs for owner with summary', async () => {
      const pgs = [{ id: 'pg-1', floors: [] }, { id: 'pg-2', floors: [] }];
      mockPrisma.pG.findMany.mockResolvedValue(pgs);

      const result = await service.findAll('owner-123');

      expect(mockPrisma.pG.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { ownerId: 'owner-123' } }));
      expect(result[0].summary).toBeDefined();
    });

    it('should throw PG_NOT_FOUND when PG not found', async () => {
      mockPrisma.pG.findUnique.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(BusinessException);
      await expect(service.findOne('non-existent')).rejects.toMatchObject({
        code: BusinessErrorCode.PG_NOT_FOUND,
        statusCode: 404,
      });
    });
  });

  describe('Floor CRUD', () => {
    it('should create a floor for a PG', async () => {
      const pgId = 'pg-123';
      const createFloorDto = { floorNumber: 1, label: 'First Floor' };
      const expectedFloor = { id: 'floor-123', pgId, ...createFloorDto };

      mockPrisma.pG.findUnique.mockResolvedValue({ id: pgId });
      mockPrisma.floor.findFirst.mockResolvedValue(null);
      mockPrisma.floor.create.mockResolvedValue(expectedFloor);

      const result = await service.createFloor(pgId, createFloorDto);

      expect(mockPrisma.floor.create).toHaveBeenCalledWith({
        data: { pgId, ...createFloorDto },
      });
      expect(result).toEqual(expectedFloor);
    });

    it('should reject duplicate floor number', async () => {
      const pgId = 'pg-123';
      const createFloorDto = { floorNumber: 1, label: 'First Floor' };

      mockPrisma.pG.findUnique.mockResolvedValue({ id: pgId });
      mockPrisma.floor.findFirst.mockResolvedValue({ id: 'existing-floor' });

      await expect(service.createFloor(pgId, createFloorDto)).rejects.toThrow(BusinessException);
      await expect(service.createFloor(pgId, createFloorDto)).rejects.toMatchObject({
        code: BusinessErrorCode.DUPLICATE_FLOOR_NUMBER,
      });
    });

    it('should verify floor belongs to PG', async () => {
      const pgId = 'pg-123';
      const floorId = 'floor-456';

      mockPrisma.pG.findUnique.mockResolvedValue({ id: pgId });
      mockPrisma.floor.findUnique.mockResolvedValue({ id: floorId, pgId: 'other-pg' });

      await expect(service.getFloor(pgId, floorId)).rejects.toThrow(BusinessException);
      await expect(service.getFloor(pgId, floorId)).rejects.toMatchObject({
        code: BusinessErrorCode.FLOOR_NOT_FOUND,
      });
    });
  });

  describe('Room CRUD', () => {
    it('should create a room for a floor', async () => {
      const pgId = 'pg-123';
      const floorId = 'floor-456';
      const createRoomDto = {
        roomNumber: '101',
        roomType: RoomType.SINGLE,
        baseRent: 10000,
        x: 0,
        y: 0,
        width: 100,
        height: 100,
      };
      const expectedRoom = { id: 'room-123', floorId, ...createRoomDto };

      mockPrisma.floor.findUnique.mockResolvedValue({ id: floorId, pgId });
      mockPrisma.room.findFirst.mockResolvedValue(null);
      mockPrisma.room.create.mockResolvedValue(expectedRoom);

      const result = await service.createRoom(pgId, floorId, createRoomDto);

      expect(mockPrisma.room.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ floorId, roomNumber: '101', capacity: 1 }),
      });
      expect(result).toEqual(expectedRoom);
    });

    it('should reject duplicate room number on same floor', async () => {
      const pgId = 'pg-123';
      const floorId = 'floor-456';
      const createRoomDto = {
        roomNumber: '101',
        roomType: RoomType.SINGLE,
        baseRent: 10000,
        x: 0,
        y: 0,
        width: 100,
        height: 100,
      };

      mockPrisma.floor.findUnique.mockResolvedValue({ id: floorId, pgId });
      mockPrisma.room.findFirst.mockResolvedValue({ id: 'existing-room' });

      await expect(service.createRoom(pgId, floorId, createRoomDto)).rejects.toThrow(BusinessException);
      await expect(service.createRoom(pgId, floorId, createRoomDto)).rejects.toMatchObject({
        code: BusinessErrorCode.DUPLICATE_ROOM_NUMBER,
      });
    });

    it('should verify room belongs to floor and PG', async () => {
      const pgId = 'pg-123';
      const floorId = 'floor-456';
      const roomId = 'room-789';

      mockPrisma.floor.findUnique.mockResolvedValue({ id: floorId, pgId });
      mockPrisma.room.findUnique.mockResolvedValue({ id: roomId, floorId: 'other-floor' });

      await expect(service.getRoom(pgId, floorId, roomId)).rejects.toThrow(BusinessException);
      await expect(service.getRoom(pgId, floorId, roomId)).rejects.toMatchObject({
        code: BusinessErrorCode.ROOM_NOT_FOUND,
      });
    });
  });

  describe('Seat CRUD', () => {
    it('should create a seat for a room', async () => {
      const pgId = 'pg-123';
      const floorId = 'floor-456';
      const roomId = 'room-789';
      const createSeatDto = { label: 'A', x: 10, y: 20 };
      const expectedSeat = { id: 'seat-123', roomId, ...createSeatDto, status: SeatStatus.VACANT, isPublicListed: true };

      mockPrisma.room.findUnique.mockResolvedValue({ id: roomId, floorId, capacity: 2, seats: [] });
      mockPrisma.seat.findFirst.mockResolvedValue(null);
      mockPrisma.seat.create.mockResolvedValue(expectedSeat);

      const result = await service.createSeat(pgId, floorId, roomId, createSeatDto);

      expect(mockPrisma.seat.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ roomId, label: 'A', status: SeatStatus.VACANT }),
      });
      expect(result).toEqual(expectedSeat);
    });

    it('should reject duplicate seat label in same room', async () => {
      const pgId = 'pg-123';
      const floorId = 'floor-456';
      const roomId = 'room-789';
      const createSeatDto = { label: 'A' };

      mockPrisma.room.findUnique.mockResolvedValue({ id: roomId, floorId, capacity: 2, seats: [] });
      mockPrisma.seat.findFirst.mockResolvedValue({ id: 'existing-seat' });

      await expect(service.createSeat(pgId, floorId, roomId, createSeatDto)).rejects.toThrow(BusinessException);
      await expect(service.createSeat(pgId, floorId, roomId, createSeatDto)).rejects.toMatchObject({
        code: BusinessErrorCode.DUPLICATE_SEAT_LABEL,
      });
    });

    it('should verify seat belongs to room, floor, and PG', async () => {
      const pgId = 'pg-123';
      const floorId = 'floor-456';
      const roomId = 'room-789';
      const seatId = 'seat-999';

      mockPrisma.room.findUnique.mockResolvedValue({ id: roomId, floorId });
      mockPrisma.seat.findUnique.mockResolvedValue({ id: seatId, roomId: 'other-room' });

      await expect(service.getSeat(pgId, floorId, roomId, seatId)).rejects.toThrow(BusinessException);
      await expect(service.getSeat(pgId, floorId, roomId, seatId)).rejects.toMatchObject({
        code: BusinessErrorCode.SEAT_NOT_FOUND,
      });
    });
  });

  describe('Blueprint', () => {
    it('should assemble blueprint from database', async () => {
      const pgId = 'pg-123';
      const mockPg = {
        id: pgId,
        floors: [
          {
            id: 'floor-1',
            label: 'Floor 1',
            floorNumber: 1,
            rooms: [
              {
                id: 'room-1',
                roomNumber: '101',
                roomType: RoomType.SINGLE,
                x: 10,
                y: 20,
                width: 100,
                height: 100,
                genderRestriction: 'BOYS',
                seats: [
                  { id: 'seat-1', label: 'A', x: 15, y: 25, status: SeatStatus.VACANT, isPublicListed: true },
                  { id: 'seat-2', label: 'B', x: 65, y: 25, status: SeatStatus.OCCUPIED, isPublicListed: false },
                ],
              },
            ],
          },
        ],
      };

      mockPrisma.pG.findUnique.mockResolvedValue(mockPg);

      const result = await service.getBlueprint(pgId);

      expect(result.pg_id).toBe(pgId);
      expect(result.floors).toHaveLength(1);
      expect(result.floors[0].floor_id).toBe('floor-1');
      expect(result.floors[0].floor_number).toBe(1);
      expect(result.floors[0].rooms).toHaveLength(1);
      expect(result.floors[0].rooms[0].label).toBe('101');
      expect(result.floors[0].rooms[0].w).toBe(100);
      expect(result.floors[0].rooms[0].h).toBe(100);
      expect(result.floors[0].rooms[0].seats).toHaveLength(2);
      expect(result.floors[0].rooms[0].seats[0].status).toBe(SeatStatus.VACANT);
      expect(result.floors[0].rooms[0].seats[0].public).toBe(true);
    });
  });
});