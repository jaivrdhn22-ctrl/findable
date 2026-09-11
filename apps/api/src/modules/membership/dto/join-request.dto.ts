import { IsNotEmpty, IsString, IsUUID, IsBoolean } from 'class-validator';

export class SubmitJoinRequestDto {
  @IsNotEmpty()
  @IsString()
  joinCode: string;
}

export class ReviewJoinRequestDto {
  @IsNotEmpty()
  @IsString()
  @IsUUID()
  membershipId: string;

  @IsNotEmpty()
  @IsBoolean()
  approve: boolean;
}