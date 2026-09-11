import { IsOptional, IsString, IsNumber, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { GenderType } from '@prisma/client';

export class DiscoverySearchDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  lat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  lng?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  radiusKm?: number = 5;

  @IsOptional()
  @IsEnum(GenderType)
  genderPref?: GenderType;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxRent?: number;
}
