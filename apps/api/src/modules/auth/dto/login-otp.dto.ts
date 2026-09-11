import { IsNotEmpty, IsPhoneNumber, IsEnum, IsOptional } from 'class-validator';
import { Role } from '@prisma/client';

export class RequestOtpDto {
  @IsNotEmpty()
  @IsPhoneNumber()
  phone: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role = Role.TENANT;
}
