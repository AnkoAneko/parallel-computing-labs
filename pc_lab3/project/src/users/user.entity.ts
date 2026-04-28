import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { SubscriptionEntity } from '../subscriptions/subscription.entity';

@Entity('users')
export class UserEntity {
  @ApiProperty({ example: 'uuid-v4' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Андрій Коваленко' })
  @Column()
  name: string;

  @ApiProperty({ example: 'andrii@example.com' })
  @Column({ unique: true })
  email: string;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => SubscriptionEntity, (sub) => sub.user, { cascade: true })
  subscriptions: SubscriptionEntity[];
}
