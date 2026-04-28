import {
  Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentEntity } from '../payments/payment.entity';

export enum SubscriptionStatus {
  ACTIVE   = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  EXPIRED  = 'EXPIRED',
}

@Entity('subscriptions')
export class SubscriptionEntity {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Зберігаємо лише ID — реальні дані беруться через user-service */
  @ApiProperty({ description: 'UUID користувача (з user-service)' })
  @Column({ name: 'user_id' })
  userId: string;

  /** Зберігаємо лише ID — реальні дані беруться через catalog-service */
  @ApiProperty({ description: 'UUID плану (з catalog-service)' })
  @Column({ name: 'plan_id' })
  planId: string;

  @ApiProperty({ enum: SubscriptionStatus })
  @Column({ type: 'enum', enum: SubscriptionStatus, default: SubscriptionStatus.ACTIVE })
  status: SubscriptionStatus;

  @ApiProperty()
  @Column({ name: 'start_date', type: 'timestamptz' })
  startDate: Date;

  @ApiProperty()
  @Column({ name: 'end_date', type: 'timestamptz' })
  endDate: Date;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => PaymentEntity, (p) => p.subscription, { cascade: true })
  payments: PaymentEntity[];
}
