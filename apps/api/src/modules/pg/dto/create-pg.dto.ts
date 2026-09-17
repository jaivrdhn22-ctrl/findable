import { IsNotEmpty, IsString, IsNumber, IsEnum, IsArray, IsObject, IsOptional, Min } from 'class-validator';
import { GenderType, PgPropertyType } from '@prisma/client';

export class CreatePgDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNotEmpty()
  @IsString()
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

  @IsNotEmpty()
  @IsNumber()
  lat: number;

  @IsNotEmpty()
  @IsNumber()
  lng: number;

  @IsNotEmpty()
  @IsEnum(GenderType)
  genderType: GenderType;

  @IsArray()
  @IsString({ each: true })
  amenities: string[];

  @IsArray()
  @IsString({ each: true })
  coverPhotos: string[];

  @IsOptional()
  @IsObject()
  featureConfig?: Record<string, any>;
}
