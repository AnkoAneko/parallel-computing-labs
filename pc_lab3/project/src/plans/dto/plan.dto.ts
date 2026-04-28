import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../common/dto/pagination.dto';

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

  @ApiPropertyOptional({ example: 'Розширений доступ' })
  @IsString()
  @IsOptional()
  description?: string;
}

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

  @ApiPropertyOptional({ example: 'Розширений доступ' })
  @IsString()
  @IsOptional()
  description?: string;
}

export class FilterPlansDto extends PaginationDto {
  @ApiPropertyOptional({ example: 'Pro', description: 'Часткова відповідність назви' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 5, description: 'Мінімальна ціна' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minPrice?: number;

  @ApiPropertyOptional({ example: 20, description: 'Максимальна ціна' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxPrice?: number;

  @ApiPropertyOptional({ enum: ['name', 'price', 'durationDays', 'createdAt'] })
  @IsOptional()
  @IsIn(['name', 'price', 'durationDays', 'createdAt'])
  sortBy?: 'name' | 'price' | 'durationDays' | 'createdAt' = 'createdAt';

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'] })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC' = 'ASC';
}
