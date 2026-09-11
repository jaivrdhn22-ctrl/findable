import { IsOptional, IsString, IsNumber, IsEnum, IsBoolean } from 'class-validator';
import { SeatStatus } from '@prisma/client';

export class UpdateSeatDto {
  @IsOptional()
  @IsString()
  label?: string;

  @IsOptional()
  @IsNumber()
  x?: number;

  @IsOptional()
  @IsNumber()
  y?: number;

  @IsOptional()
  @IsEnum(SeatStatus)
  status?: SeatStatus;

  @IsOptional()
  @IsBoolean()
  isPublicListed?: boolean;
}