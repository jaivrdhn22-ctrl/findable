import { IsNotEmpty, IsString, IsNumber, IsOptional, IsBoolean, IsEnum } from 'class-validator';
import { SeatStatus } from '@prisma/client';

export class CreateSeatDto {
  @IsNotEmpty()
  @IsString()
  label: string;

  @IsOptional()
  @IsNumber()
  x?: number = 0;

  @IsOptional()
  @IsNumber()
  y?: number = 0;

  @IsOptional()
  @IsEnum(SeatStatus)
  status?: SeatStatus = SeatStatus.VACANT;

  @IsOptional()
  @IsBoolean()
  isPublicListed?: boolean = true;
}