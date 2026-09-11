export interface MarketplaceListing {
  id: string;
  seatId: string;
  isActive: boolean;
  displayGenderPref?: string | null;
  displayRent?: number | null;
  displayAmenities: string[];
  publicNote?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface DiscoveryProfile {
  id: string;
  tenantId: string;
  occupationCategory?: string | null;
  ageBand?: string | null;
  nonSmoker: boolean;
  shortBlurb?: string | null;
  optedIn: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}
