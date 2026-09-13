import { IsNotEmpty, IsString, IsArray, ValidateNested, IsNumber, IsBoolean, IsOptional, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { SeatStatus, RoomType } from '@prisma/client';

export class BlueprintSeatDto {
  @IsNotEmpty()
  @IsString()
  id: string;

  @IsOptional()
  @IsString()
  label?: string;

  @IsNotEmpty()
  @IsNumber()
  x: number;

  @IsNotEmpty()
  @IsNumber()
  y: number;

  @IsNotEmpty()
  status: SeatStatus;

  @IsBoolean()
  public: boolean;
}

export class BlueprintRoomDto {
  @IsNotEmpty()
  @IsString()
  id: string;

  @IsNotEmpty()
  @IsString()
  label: string;

  @IsOptional()
  @IsEnum(RoomType)
  roomType?: RoomType;

  @IsNotEmpty()
  @IsNumber()
  x: number;

  @IsNotEmpty()
  @IsNumber()
  y: number;

  @IsNotEmpty()
  @IsNumber()
  w: number;

  @IsNotEmpty()
  @IsNumber()
  h: number;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BlueprintSeatDto)
  seats: BlueprintSeatDto[];
}

export class BlueprintFloorDto {
  @IsNotEmpty()
  @IsString()
  floor_id: string;

  @IsNotEmpty()
  @IsString()
  label: string;

  @IsNotEmpty()
  @IsNumber()
  floor_number: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BlueprintRoomDto)
  rooms: BlueprintRoomDto[];
}

export class SaveBlueprintDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BlueprintFloorDto)
  floors: BlueprintFloorDto[];
}

export class BlueprintLayoutSeatDto {
  @IsNotEmpty()
  @IsString()
  id: string;

  @IsNotEmpty()
  @IsNumber()
  x: number;

  @IsNotEmpty()
  @IsNumber()
  y: number;
}

export class BlueprintLayoutRoomDto {
  @IsNotEmpty()
  @IsString()
  id: string;

  @IsNotEmpty()
  @IsNumber()
  x: number;

  @IsNotEmpty()
  @IsNumber()
  y: number;

  @IsNotEmpty()
  @IsNumber()
  w: number;

  @IsNotEmpty()
  @IsNumber()
  h: number;
}

export class BlueprintLayoutFloorDto {
  @IsNotEmpty()
  @IsString()
  id: string;

  @IsOptional()
  @IsString()
  label?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BlueprintLayoutRoomDto)
  rooms: BlueprintLayoutRoomDto[];
}

export class UpdateBlueprintLayoutDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BlueprintLayoutFloorDto)
  floors: BlueprintLayoutFloorDto[];
}