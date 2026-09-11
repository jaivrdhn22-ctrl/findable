import { IsOptional, IsString, IsNumber } from 'class-validator';

export class UpdateFloorDto {
  @IsOptional()
  @IsNumber()
  floorNumber?: number;

  @IsOptional()
  @IsString()
  label?: string;
}