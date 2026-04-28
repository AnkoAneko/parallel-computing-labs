import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { SubscriptionEntity, SubscriptionStatus } from './subscription.entity';
import { CreateSubscriptionDto, FilterSubscriptionsDto, UpdateSubscriptionDto } from './dto/subscription.dto';
import { PaymentEntity, PaymentStatus } from '../payments/payment.entity';
import { PaginatedResponse } from '../common/dto/pagination.dto';
import { UserClient } from '../clients/user.client';
import { CatalogClient } from '../clients/catalog.client';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(SubscriptionEntity)
    private readonly subRepo: Repository<SubscriptionEntity>,
    private readonly dataSource: DataSource,
    private readonly userClient: UserClient,
    private readonly catalogClient: CatalogClient,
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
    });

    return new PaginatedResponse(data, total, filter.page ?? 1, filter.limit ?? 10);
  }

  async findOne(id: string): Promise<SubscriptionEntity> {
    const sub = await this.subRepo.findOne({ where: { id } });
    if (!sub) throw new NotFoundException(`Підписку з id "${id}" не знайдено`);
    return sub;
  }

  async findByUser(userId: string): Promise<SubscriptionEntity[]> {
    // Міжсервісний виклик: перевіряємо існування користувача у user-service
    await this.userClient.findOne(userId);
    return this.subRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Транзакційне створення підписки + першого платежу.
   * Перед збереженням виконуються два міжсервісні REST-виклики:
   *  1. user-service  → перевірка існування користувача
   *  2. catalog-service → отримання ціни та тривалості плану
   */
  async create(dto: CreateSubscriptionDto): Promise<SubscriptionEntity> {
    // ── Міжсервісні виклики ──────────────────────────────────────────────────
    await this.userClient.findOne(dto.userId);           // 404 або 503 якщо сервіс впав
    const plan = await this.catalogClient.findOne(dto.planId);

    // ── Транзакційне збереження в billing_db ─────────────────────────────────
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

      // Автоматично створюємо перший платіж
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
