import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class CreatePlanDto {
  @ApiProperty({ example: 'Pro' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 9.99 })
  @IsNumber()
  @IsPositive()
  price: number;

  @ApiProperty({ example: 30 })
  @IsNumber()
  @IsPositive()
  durationDays: number;

  @ApiPropertyOptional({ example: 'Full access to all features' })
  @IsString()
  @IsOptional()
  description?: string;
}
