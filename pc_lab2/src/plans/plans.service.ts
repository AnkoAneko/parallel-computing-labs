import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { SubscriptionPlan } from './plan.model';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';

@Injectable()
export class PlansService {
  private plans: Map<string, SubscriptionPlan> = new Map();

  findAll(): SubscriptionPlan[] {
    return Array.from(this.plans.values());
  }

  findOne(id: string): SubscriptionPlan {
    const plan = this.plans.get(id);
    if (!plan) {
      throw new NotFoundException(`Plan with id "${id}" not found`);
    }
    return plan;
  }

  create(dto: CreatePlanDto): SubscriptionPlan {
    const nameExists = Array.from(this.plans.values()).some(
      (p) => p.name === dto.name,
    );
    if (nameExists) {
      throw new ConflictException(`Plan with name "${dto.name}" already exists`);
    }

    const plan = new SubscriptionPlan({
      id: uuidv4(),
      name: dto.name,
      price: dto.price,
      durationDays: dto.durationDays,
      description: dto.description ?? '',
      createdAt: new Date(),
    });

    this.plans.set(plan.id, plan);
    return plan;
  }

  update(id: string, dto: UpdatePlanDto): SubscriptionPlan {
    const plan = this.findOne(id);

    if (dto.name && dto.name !== plan.name) {
      const nameExists = Array.from(this.plans.values()).some(
        (p) => p.name === dto.name,
      );
      if (nameExists) {
        throw new ConflictException(`Plan with name "${dto.name}" already exists`);
      }
    }

    const updated = new SubscriptionPlan({ ...plan, ...dto });
    this.plans.set(id, updated);
    return updated;
  }

  remove(id: string): void {
    this.findOne(id);
    this.plans.delete(id);
  }
}
