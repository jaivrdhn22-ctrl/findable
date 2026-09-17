import { IsOptional, IsString, IsNumber, IsEnum, IsArray, IsObject, Min } from 'class-validator';
import { GenderType, PgPropertyType } from '@prisma/client';

export class UpdatePgDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  address?: string;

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

  @IsOptional()
  @IsNumber()
  lat?: number;

  @IsOptional()
  @IsNumber()
  lng?: number;

  @IsOptional()
  @IsEnum(GenderType)
  genderType?: GenderType;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  coverPhotos?: string[];

  @IsOptional()
  @IsObject()
  featureConfig?: Record<string, any>;
}
