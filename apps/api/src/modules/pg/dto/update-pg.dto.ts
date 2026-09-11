import { IsOptional, IsString, IsNumber, IsEnum, IsArray, IsObject } from 'class-validator';
import { GenderType } from '@prisma/client';

export class UpdatePgDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  address?: string;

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
