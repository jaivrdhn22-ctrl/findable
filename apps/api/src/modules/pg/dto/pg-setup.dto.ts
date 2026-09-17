import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { GenderType, PgPropertyType, RoomType } from '@prisma/client';

export class PgSetupBasicDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsOptional()
  @IsString()
  contactEmail?: string;

  @IsOptional()
  @IsEnum(PgPropertyType)
  pgType?: PgPropertyType;

  @IsOptional()
  @IsNumber()
  @Min(0)
  securityDepositDefault?: number;

  @IsNumber()
  lat: number;

  @IsNumber()
  lng: number;

  @IsEnum(GenderType)
  genderType: GenderType;

  @IsArray()
  @IsString({ each: true })
  amenities: string[];

  @IsArray()
  @IsString({ each: true })
  coverPhotos: string[];
}

export class PgSetupFloorDto {
  @IsNumber()
  floorNumber: number;

  @IsString()
  label: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PgSetupRoomDto)
  rooms: PgSetupRoomDto[];
}

export class PgSetupRoomDto {
  @IsString()
  roomNumber: string;

  @IsEnum(RoomType)
  roomType: RoomType;

  @IsOptional()
  @IsNumber()
  @Min(1)
  capacity?: number;

  @IsNumber()
  @Min(0)
  baseRent: number;

  @IsOptional()
  @IsString()
  genderRestriction?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PgSetupBedDto)
  beds: PgSetupBedDto[];
}

export class PgSetupBedDto {
  @IsString()
  label: string;
}

export class CreatePgSetupDto {
  @ValidateNested()
  @Type(() => PgSetupBasicDto)
  pg: PgSetupBasicDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PgSetupFloorDto)
  floors: PgSetupFloorDto[];

  @IsOptional()
  applyAutoLayout?: boolean = true;
}
