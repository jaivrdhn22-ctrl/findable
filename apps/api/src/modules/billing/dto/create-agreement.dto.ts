import { IsNotEmpty, IsString, IsDateString, IsObject } from 'class-validator';

export class CreateAgreementDto {
  @IsNotEmpty()
  @IsString()
  membershipId: string;

  @IsNotEmpty()
  @IsString()
  documentUrl: string;

  @IsNotEmpty()
  @IsDateString()
  validUntil: string;

  @IsNotEmpty()
  @IsObject()
  termsSnapshot: Record<string, any>;
}
