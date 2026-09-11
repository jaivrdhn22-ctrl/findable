import { Injectable } from '@nestjs/common';
import { DiscoverySearchDto } from './dto/discovery-search.dto';
import { UpdateDiscoveryProfileDto } from './dto/discovery-profile.dto';

@Injectable()
export class DiscoveryService {
  async searchMarketplace(dto: DiscoverySearchDto) {
    // TODO: Perform geo-spatial search (PostGIS / Haversine) for PGs with isPublicListed seats and featureConfig.enablePublicDiscovery == true
    return [
      {
        listingId: 'listing-1',
        seatId: 'seat-101-a',
        pgName: 'Sunshine PG for Men',
        address: 'HSR Layout Sector 1, Bengaluru',
        lat: 12.9121,
        lng: 77.6446,
        displayRent: 9500,
        displayGenderPref: 'BOYS',
        displayAmenities: ['WiFi', 'AC', '3 Times Meals'],
        roomNumber: '101',
        seatLabel: 'A',
        publicNote: 'Corner seat near window with ample natural light',
      },
    ];
  }

  async getPublicBlueprintView(pgId: string) {
    // TODO: Return stripped-down floorplan containing ONLY room shapes and VACANT + isPublicListed seats (hiding tenant PII)
    return {
      pg_id: pgId,
      public_rooms: [
        {
          id: 'room-101',
          label: '101',
          x: 10,
          y: 10,
          w: 120,
          h: 100,
          vacant_seats: [
            { id: 'seat-101-a', label: 'A', status: 'VACANT' },
          ],
        },
      ],
    };
  }

  async updateTenantProfile(tenantId: string, dto: UpdateDiscoveryProfileDto) {
    // TODO: Upsert tenant DiscoveryProfile for roommate matching
    return {
      tenantId,
      ...dto,
      optedIn: dto.optedIn ?? true,
      updatedAt: new Date(),
    };
  }

  async getOptedInProfiles() {
    // TODO: Query optedIn DiscoveryProfiles for roommate matching board
    return [
      {
        tenantId: 'tenant-user-2',
        occupationCategory: 'Software Engineer',
        ageBand: '22-26',
        nonSmoker: true,
        shortBlurb: 'Quiet professional looking for a clean, peaceful room in HSR Layout.',
        optedIn: true,
      },
    ];
  }
}
