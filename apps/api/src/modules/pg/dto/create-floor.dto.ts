import { IsNotEmpty, IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateFloorDto {
  @IsNotEmpty()
  @IsNumber()
  floorNumber: number;

  @IsNotEmpty()
  @IsString()
  label: string;
}