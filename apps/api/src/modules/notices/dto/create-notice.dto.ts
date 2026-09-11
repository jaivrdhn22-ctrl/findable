import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateNoticeDto {
  @IsNotEmpty()
  @IsString()
  pgId: string;

  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  body: string;

  @IsOptional()
  @IsString()
  target?: string;
}
