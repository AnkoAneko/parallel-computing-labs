import { Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Subscription, SubscriptionStatus } from './subscription.model';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { UsersService } from '../users/users.service';
import { PlansService } from '../plans/plans.service';

@Injectable()
export class SubscriptionsService {
  private subscriptions: Map<string, Subscription> = new Map();

  constructor(
    private readonly usersService: UsersService,
    private readonly plansService: PlansService,
  ) {}

  findAll(): Subscription[] {
    return Array.from(this.subscriptions.values());
  }

  findOne(id: string): Subscription {
    const subscription = this.subscriptions.get(id);
    if (!subscription) {
      throw new NotFoundException(`Subscription with id "${id}" not found`);
    }
    return subscription;
  }

  findByUser(userId: string): Subscription[] {
    // validate user exists
    this.usersService.findOne(userId);
    return Array.from(this.subscriptions.values()).filter(
      (s) => s.userId === userId,
    );
  }

  create(dto: CreateSubscriptionDto): Subscription {
    // validate that user and plan exist
    this.usersService.findOne(dto.userId);
    const plan = this.plansService.findOne(dto.planId);

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + plan.durationDays);

    const subscription = new Subscription({
      id: uuidv4(),
      userId: dto.userId,
      planId: dto.planId,
      status: SubscriptionStatus.ACTIVE,
      startDate,
      endDate,
      createdAt: new Date(),
    });

    this.subscriptions.set(subscription.id, subscription);
    return subscription;
  }

  update(id: string, dto: UpdateSubscriptionDto): Subscription {
    const subscription = this.findOne(id);
    const updated = new Subscription({ ...subscription, ...dto });
    this.subscriptions.set(id, updated);
    return updated;
  }

  remove(id: string): void {
    this.findOne(id);
    this.subscriptions.delete(id);
  }
}
