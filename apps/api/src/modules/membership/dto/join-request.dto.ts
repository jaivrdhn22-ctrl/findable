import { IsNotEmpty, IsString } from 'class-validator';

export class SubmitJoinRequestDto {
  @IsNotEmpty()
  @IsString()
  joinCode: string;

  @IsNotEmpty()
  @IsString()
  seatId: string;
}

export class ReviewJoinRequestDto {
  @IsNotEmpty()
  @IsString()
  membershipId: string;

  @IsNotEmpty()
  approve: boolean;
}
