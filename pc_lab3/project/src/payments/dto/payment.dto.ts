import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsUUID,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaymentStatus } from '../payment.entity';

export class CreatePaymentDto {
  @ApiProperty({ example: 'uuid-of-subscription' })
  @IsUUID()
  @IsNotEmpty()
  subscriptionId: string;

  @ApiProperty({ example: 9.99 })
  @IsNumber()
  @IsPositive()
  amount: number;
}

export class UpdatePaymentDto {
  @ApiPropertyOptional({ enum: PaymentStatus, example: PaymentStatus.PAID })
  @IsEnum(PaymentStatus)
  @IsOptional()
  status?: PaymentStatus;
}

export class FilterPaymentsDto extends PaginationDto {
  @ApiPropertyOptional({ example: 'uuid-of-subscription' })
  @IsOptional()
  @IsUUID()
  subscriptionId?: string;

  @ApiPropertyOptional({ enum: PaymentStatus })
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minAmount?: number;

  @ApiPropertyOptional({ example: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxAmount?: number;

  @ApiPropertyOptional({ enum: ['amount', 'status', 'createdAt', 'paidAt'] })
  @IsOptional()
  @IsIn(['amount', 'status', 'createdAt', 'paidAt'])
  sortBy?: 'amount' | 'status' | 'createdAt' | 'paidAt' = 'createdAt';

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'] })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC' = 'DESC';
}
