import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class LayoutBedDto {
  @IsString()
  id: string;

  @IsNumber()
  x: number;

  @IsNumber()
  y: number;
}

export class LayoutRoomDto {
  @IsString()
  id: string;

  @IsNumber()
  x: number;

  @IsNumber()
  y: number;

  @IsNumber()
  width: number;

  @IsNumber()
  height: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LayoutBedDto)
  beds?: LayoutBedDto[];
}

export class LayoutFloorDto {
  @IsString()
  id: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LayoutRoomDto)
  rooms: LayoutRoomDto[];
}

export class UpdatePgLayoutDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LayoutFloorDto)
  floors: LayoutFloorDto[];
}

export class ReorderFloorsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FloorOrderItemDto)
  floors: FloorOrderItemDto[];
}

export class FloorOrderItemDto {
  @IsString()
  id: string;

  @IsNumber()
  floorNumber: number;
}
