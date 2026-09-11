import { IsNotEmpty, IsString, IsOptional, IsNumber } from 'class-validator';

export class CreateJoinCodeDto {
  @IsNotEmpty()
  @IsString()
  pgId: string;

  @IsOptional()
  @IsString()
  seatId?: string;

  @IsOptional()
  @IsNumber()
  expiresInHours?: number = 48;
}
