import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePgDto } from './dto/create-pg.dto';
import { UpdatePgDto } from './dto/update-pg.dto';
import { SaveBlueprintDto } from './dto/blueprint.dto';

@Injectable()
export class PgService {
  async create(ownerId: string, dto: CreatePgDto) {
    // TODO: Create PG entity in PostgreSQL using Prisma client
    return {
      id: 'mock-pg-uuid-1',
      ownerId,
      ...dto,
      featureConfig: dto.featureConfig || {
        enableNotices: true,
        enableUtilityBilling: true,
        enablePublicDiscovery: true,
      },
      createdAt: new Date(),
    };
  }

  async findAll(ownerId?: string) {
    // TODO: Query PGs owned by user or public list
    return [
      {
        id: 'mock-pg-uuid-1',
        ownerId: ownerId || 'mock-owner-id',
        name: 'Sunshine PG for Men',
        address: 'HSR Layout Sector 1, Bengaluru',
        lat: 12.9121,
        lng: 77.6446,
        genderType: 'BOYS',
        amenities: ['WiFi', 'AC', '3 Times Meals', 'Laundry'],
        coverPhotos: ['https://example.com/pg-cover.jpg'],
        featureConfig: { enableNotices: true, enableUtilityBilling: true },
      },
    ];
  }

  async findOne(id: string) {
    // TODO: Fetch single PG record with floors, rooms, seats
    return {
      id,
      name: 'Sunshine PG for Men',
      address: 'HSR Layout Sector 1, Bengaluru',
      lat: 12.9121,
      lng: 77.6446,
      genderType: 'BOYS',
      amenities: ['WiFi', 'AC', '3 Times Meals', 'Laundry'],
      coverPhotos: ['https://example.com/pg-cover.jpg'],
      featureConfig: { enableNotices: true, enableUtilityBilling: true },
    };
  }

  async update(id: string, dto: UpdatePgDto) {
    // TODO: Update PG entity and featureConfig JSON
    return { id, ...dto, updatedAt: new Date() };
  }

  async saveBlueprint(pgId: string, dto: SaveBlueprintDto) {
    // TODO: Sync blueprint JSON shape (floors -> rooms -> seats) into PostgreSQL floor, room, seat tables
    return {
      message: 'Blueprint canvas saved successfully',
      pgId,
      floorsCount: dto.floors.length,
    };
  }

  async getBlueprint(pgId: string) {
    // TODO: Construct Blueprint JSON from database tables
    return {
      pg_id: pgId,
      floors: [
        {
          floor_id: 'floor-1',
          label: 'Floor 1',
          floor_number: 1,
          rooms: [
            {
              id: 'room-101',
              label: '101',
              x: 10,
              y: 10,
              w: 120,
              h: 100,
              gender: 'BOYS',
              seats: [
                { id: 'seat-101-a', label: 'A', x: 20, y: 30, status: 'VACANT', public: true },
                { id: 'seat-101-b', label: 'B', x: 70, y: 30, status: 'OCCUPIED', public: false },
              ],
            },
          ],
        },
      ],
    };
  }
}
