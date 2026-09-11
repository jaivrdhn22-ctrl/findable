import { IsNotEmpty, IsString, IsNumber, IsEnum, IsOptional } from 'class-validator';
import { RoomType } from '@prisma/client';

export class CreateRoomDto {
  @IsNotEmpty()
  @IsString()
  roomNumber: string;

  @IsNotEmpty()
  @IsEnum(RoomType)
  roomType: RoomType;

  @IsOptional()
  @IsString()
  genderRestriction?: string;

  @IsNotEmpty()
  @IsNumber()
  baseRent: number;

  @IsNotEmpty()
  @IsNumber()
  x: number;

  @IsNotEmpty()
  @IsNumber()
  y: number;

  @IsNotEmpty()
  @IsNumber()
  width: number;

  @IsNotEmpty()
  @IsNumber()
  height: number;
}