import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { SubscriptionEntity, SubscriptionStatus } from './subscription.entity';
import {
  CreateSubscriptionDto,
  FilterSubscriptionsDto,
  UpdateSubscriptionDto,
} from './dto/subscription.dto';
import { UsersService } from '../users/users.service';
import { PlansService } from '../plans/plans.service';
import { PaymentEntity, PaymentStatus } from '../payments/payment.entity';
import { PaginatedResponse } from '../common/dto/pagination.dto';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(SubscriptionEntity)
    private readonly subRepo: Repository<SubscriptionEntity>,
    private readonly usersService: UsersService,
    private readonly plansService: PlansService,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(filter: FilterSubscriptionsDto): Promise<PaginatedResponse<SubscriptionEntity>> {
    const where: any = {};
    if (filter.userId) where.userId = filter.userId;
    if (filter.planId) where.planId = filter.planId;
    if (filter.status) where.status = filter.status;

    const [data, total] = await this.subRepo.findAndCount({
      where,
      order: { [filter.sortBy ?? 'createdAt']: filter.order ?? 'DESC' },
      skip:  filter.skip,
      take:  filter.limit ?? 10,
      relations: ['user', 'plan'],
    });

    return new PaginatedResponse(data, total, filter.page ?? 1, filter.limit ?? 10);
  }

  async findOne(id: string): Promise<SubscriptionEntity> {
    const sub = await this.subRepo.findOne({
      where: { id },
      relations: ['user', 'plan'],
    });
    if (!sub) throw new NotFoundException(`Підписку з id "${id}" не знайдено`);
    return sub;
  }

  async findByUser(userId: string): Promise<SubscriptionEntity[]> {
    await this.usersService.findOne(userId); // перевірка існування
    return this.subRepo.find({
      where: { userId },
      relations: ['plan'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Транзакційне створення підписки + першого платежу.
   * Якщо щось піде не так — обидва записи відкочуються.
   */
  async create(dto: CreateSubscriptionDto): Promise<SubscriptionEntity> {
    await this.usersService.findOne(dto.userId);
    const plan = await this.plansService.findOne(dto.planId);

    return this.dataSource.transaction(async (manager) => {
      const startDate = new Date();
      const endDate   = new Date();
      endDate.setDate(endDate.getDate() + plan.durationDays);

      const subscription = manager.create(SubscriptionEntity, {
        userId:    dto.userId,
        planId:    dto.planId,
        status:    SubscriptionStatus.ACTIVE,
        startDate,
        endDate,
      });
      const savedSub = await manager.save(subscription);

      // Автоматично створюємо перший платіж у тій самій транзакції
      const payment = manager.create(PaymentEntity, {
        subscriptionId: savedSub.id,
        amount:         plan.price,
        status:         PaymentStatus.PENDING,
      });
      await manager.save(payment);

      return savedSub;
    });
  }

  async update(id: string, dto: UpdateSubscriptionDto): Promise<SubscriptionEntity> {
    const sub = await this.findOne(id);
    Object.assign(sub, dto);
    return this.subRepo.save(sub);
  }

  async remove(id: string): Promise<void> {
    const sub = await this.findOne(id);
    await this.subRepo.remove(sub);
  }
}
