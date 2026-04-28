import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class UpdatePlanDto {
  @ApiPropertyOptional({ example: 'Pro' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: 9.99 })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  price?: number;

  @ApiPropertyOptional({ example: 30 })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  durationDays?: number;

  @ApiPropertyOptional({ example: 'Full access to all features' })
  @IsString()
  @IsOptional()
  description?: string;
}
