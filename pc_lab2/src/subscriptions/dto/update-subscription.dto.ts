import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { SubscriptionStatus } from '../subscription.model';

export class UpdateSubscriptionDto {
  @ApiPropertyOptional({ enum: SubscriptionStatus, example: SubscriptionStatus.INACTIVE })
  @IsEnum(SubscriptionStatus)
  @IsOptional()
  status?: SubscriptionStatus;
}
