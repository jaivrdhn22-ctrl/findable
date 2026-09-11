import { IsOptional, IsString, IsBoolean } from 'class-validator';

export class UpdateDiscoveryProfileDto {
  @IsOptional()
  @IsString()
  occupationCategory?: string;

  @IsOptional()
  @IsString()
  ageBand?: string;

  @IsOptional()
  @IsBoolean()
  nonSmoker?: boolean;

  @IsOptional()
  @IsString()
  shortBlurb?: string;

  @IsOptional()
  @IsBoolean()
  optedIn?: boolean;
}
