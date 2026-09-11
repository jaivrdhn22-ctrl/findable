import { IsNotEmpty, IsString, IsNumber, IsEnum, IsArray, IsObject, IsOptional } from 'class-validator';
import { GenderType } from '@prisma/client';

export class CreatePgDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  address: string;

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
