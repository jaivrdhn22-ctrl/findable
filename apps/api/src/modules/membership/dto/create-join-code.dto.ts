import { IsNotEmpty, IsString, IsOptional, IsNumber, IsUUID } from 'class-validator';

export class CreateJoinCodeDto {
  @IsNotEmpty()
  @IsString()
  @IsUUID()
  pgId: string;

  @IsOptional()
  @IsString()
  @IsUUID()
  seatId?: string;

  @IsOptional()
  @IsNumber()
  expiresInHours?: number = 48;
}

export class ValidateJoinCodeDto {
  @IsNotEmpty()
  @IsString()
  code: string;
}