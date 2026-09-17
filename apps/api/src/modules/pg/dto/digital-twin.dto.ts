import { IsNotEmpty, IsNumber, IsString, IsOptional, IsBoolean, IsEnum, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { SpatialObjectType } from '@findable/shared-types';

export class Vector3Dto {
  @IsNotEmpty()
  @IsNumber()
  x: number;

  @IsNotEmpty()
  @IsNumber()
  y: number;

  @IsNotEmpty()
  @IsNumber()
  z: number;
}

export class EulerRotationDto {
  @IsNotEmpty()
  @IsNumber()
  x: number;

  @IsNotEmpty()
  @IsNumber()
  y: number;

  @IsNotEmpty()
  @IsNumber()
  z: number;
}

export class Dimensions3DDto {
  @IsNotEmpty()
  @IsNumber()
  width: number;

  @IsNotEmpty()
  @IsNumber()
  height: number;

  @IsNotEmpty()
  @IsNumber()
  depth: number;
}

export class Transform3DDto {
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => Vector3Dto)
  position: Vector3Dto;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => EulerRotationDto)
  rotation: EulerRotationDto;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => Vector3Dto)
  scale: Vector3Dto;
}

export class SpatialObjectMetadataDto {
  @IsOptional()
  @IsString()
  businessId?: string;

  @IsOptional()
  @IsString()
  label?: string;

  @IsOptional()
  @IsString()
  roomType?: string;

  @IsOptional()
  @IsString()
  genderRestriction?: string;

  @IsOptional()
  @IsNumber()
  baseRent?: number;

  @IsOptional()
  @IsString()
  seatStatus?: string;

  @IsOptional()
  @IsBoolean()
  isPublicListed?: boolean;
}

export class SpatialObjectDto {
  @IsNotEmpty()
  @IsString()
  id: string;

  @IsNotEmpty()
  @IsEnum(SpatialObjectType)
  type: SpatialObjectType;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => Transform3DDto)
  transform: Transform3DDto;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => Dimensions3DDto)
  dimensions: Dimensions3DDto;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => SpatialObjectMetadataDto)
  metadata: SpatialObjectMetadataDto;

  @IsOptional()
  @IsString()
  parentId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  childrenIds?: string[];

  @IsNotEmpty()
  @IsBoolean()
  visible: boolean;

  @IsNotEmpty()
  @IsBoolean()
  selectable: boolean;
}

export class DigitalTwinFloorDto {
  @IsNotEmpty()
  @IsString()
  id: string;

  @IsNotEmpty()
  @IsNumber()
  floorNumber: number;

  @IsNotEmpty()
  @IsString()
  label: string;

  @IsNotEmpty()
  @IsString()
  spatialObjectId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DigitalTwinRoomDto)
  rooms: DigitalTwinRoomDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpatialObjectDto)
  walls: SpatialObjectDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpatialObjectDto)
  doors: SpatialObjectDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpatialObjectDto)
  windows: SpatialObjectDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpatialObjectDto)
  corridors: SpatialObjectDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpatialObjectDto)
  stairs: SpatialObjectDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpatialObjectDto)
  lifts: SpatialObjectDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpatialObjectDto)
  balconies: SpatialObjectDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpatialObjectDto)
  commonAreas: SpatialObjectDto[];
}

export class DigitalTwinRoomDto {
  @IsNotEmpty()
  @IsString()
  id: string;

  @IsNotEmpty()
  @IsString()
  label: string;

  @IsNotEmpty()
  @IsString()
  roomType: string;

  @IsNotEmpty()
  @IsString()
  spatialObjectId: string;

  @IsNotEmpty()
  @IsString()
  floorId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DigitalTwinSeatDto)
  seats: DigitalTwinSeatDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpatialObjectDto)
  walls: SpatialObjectDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => SpatialObjectDto)
  door: SpatialObjectDto | null;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpatialObjectDto)
  windows: SpatialObjectDto[];
}

export class DigitalTwinSeatDto {
  @IsNotEmpty()
  @IsString()
  id: string;

  @IsNotEmpty()
  @IsString()
  label: string;

  @IsNotEmpty()
  @IsString()
  spatialObjectId: string;

  @IsNotEmpty()
  @IsString()
  roomId: string;

  @IsNotEmpty()
  @IsString()
  status: string;

  @IsNotEmpty()
  @IsBoolean()
  isPublicListed: boolean;
}

export class DigitalTwinConfigDto {
  @IsNotEmpty()
  @IsNumber()
  version: number;

  @IsNotEmpty()
  @IsString()
  units: string;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => SpatialObjectDto)
  building: SpatialObjectDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DigitalTwinFloorDto)
  floors: DigitalTwinFloorDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpatialObjectDto)
  globalObjects: SpatialObjectDto[];

  @IsNotEmpty()
  @IsString()
  createdAt: string;

  @IsNotEmpty()
  @IsString()
  updatedAt: string;
}

export class SaveDigitalTwinDto {
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => DigitalTwinConfigDto)
  digitalTwin: DigitalTwinConfigDto;
}

export class UpdateDigitalTwinLayoutDto {
  @IsNotEmpty()
  @IsString()
  objectId: string;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => Transform3DDto)
  transform: Transform3DDto;
}

export class UpdateDigitalTwinObjectDto {
  @IsNotEmpty()
  @IsString()
  objectId: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => Transform3DDto)
  transform?: Transform3DDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => Dimensions3DDto)
  dimensions?: Dimensions3DDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => SpatialObjectMetadataDto)
  metadata?: SpatialObjectMetadataDto;

  @IsOptional()
  @IsBoolean()
  visible?: boolean;

  @IsOptional()
  @IsBoolean()
  selectable?: boolean;
}