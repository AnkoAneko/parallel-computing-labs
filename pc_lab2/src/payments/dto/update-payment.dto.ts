import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaymentStatus } from '../payment.model';

export class UpdatePaymentDto {
  @ApiPropertyOptional({ enum: PaymentStatus, example: PaymentStatus.PAID })
  @IsEnum(PaymentStatus)
  @IsOptional()
  status?: PaymentStatus;
}
