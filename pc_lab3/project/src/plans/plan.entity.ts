import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SubscriptionEntity } from '../subscriptions/subscription.entity';

@Entity('subscription_plans')
export class SubscriptionPlanEntity {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Pro' })
  @Column({ unique: true })
  name: string;

  @ApiProperty({ example: 9.99 })
  @Column({ type: 'numeric', precision: 10, scale: 2 })
  price: number;

  @ApiProperty({ example: 30 })
  @Column({ name: 'duration_days' })
  durationDays: number;

  @ApiPropertyOptional({ example: 'Розширений доступ' })
  @Column({ default: '' })
  description: string;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => SubscriptionEntity, (sub) => sub.plan)
  subscriptions: SubscriptionEntity[];
}
