import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UserEntity } from '../users/user.entity';
import { SubscriptionPlanEntity } from '../plans/plan.entity';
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

  @ApiProperty()
  @Column({ name: 'user_id' })
  userId: string;

  @ApiProperty()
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

  @ManyToOne(() => UserEntity, (user) => user.subscriptions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @ManyToOne(() => SubscriptionPlanEntity, (plan) => plan.subscriptions, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'plan_id' })
  plan: SubscriptionPlanEntity;

  @OneToMany(() => PaymentEntity, (payment) => payment.subscription, { cascade: true })
  payments: PaymentEntity[];
}
