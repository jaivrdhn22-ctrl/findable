import { IsNotEmpty, IsString, IsNumber, IsEnum, IsDateString } from 'class-validator';
import { UtilityType, SplitMethod } from '@prisma/client';

export class CreateUtilityChargeDto {
  @IsNotEmpty()
  @IsString()
  roomId: string;

  @IsNotEmpty()
  @IsString()
  pgId: string;

  @IsNotEmpty()
  @IsEnum(UtilityType)
  type: UtilityType;

  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @IsNotEmpty()
  @IsDateString()
  billingPeriodStart: string;

  @IsNotEmpty()
  @IsDateString()
  billingPeriodEnd: string;

  @IsNotEmpty()
  @IsEnum(SplitMethod)
  splitMethod: SplitMethod;
}
