import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, DataSource, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { PaymentEntity, PaymentStatus } from './payment.entity';
import {
  CreatePaymentDto,
  FilterPaymentsDto,
  UpdatePaymentDto,
} from './dto/payment.dto';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { SubscriptionStatus } from '../subscriptions/subscription.entity';
import { PaginatedResponse } from '../common/dto/pagination.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly paymentRepo: Repository<PaymentEntity>,
    private readonly subscriptionsService: SubscriptionsService,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(filter: FilterPaymentsDto): Promise<PaginatedResponse<PaymentEntity>> {
    const where: any = {};
    if (filter.subscriptionId) where.subscriptionId = filter.subscriptionId;
    if (filter.status)         where.status = filter.status;

    if (filter.minAmount !== undefined && filter.maxAmount !== undefined) {
      where.amount = Between(filter.minAmount, filter.maxAmount);
    } else if (filter.minAmount !== undefined) {
      where.amount = MoreThanOrEqual(filter.minAmount);
    } else if (filter.maxAmount !== undefined) {
      where.amount = LessThanOrEqual(filter.maxAmount);
    }

    const [data, total] = await this.paymentRepo.findAndCount({
      where,
      order: { [filter.sortBy ?? 'createdAt']: filter.order ?? 'DESC' },
      skip:  filter.skip,
      take:  filter.limit ?? 10,
      relations: ['subscription'],
    });

    return new PaginatedResponse(data, total, filter.page ?? 1, filter.limit ?? 10);
  }

  async findOne(id: string): Promise<PaymentEntity> {
    const payment = await this.paymentRepo.findOne({
      where: { id },
      relations: ['subscription'],
    });
    if (!payment) throw new NotFoundException(`Платіж з id "${id}" не знайдено`);
    return payment;
  }

  async findBySubscription(subscriptionId: string): Promise<PaymentEntity[]> {
    await this.subscriptionsService.findOne(subscriptionId);
    return this.paymentRepo.find({
      where: { subscriptionId },
      order: { createdAt: 'DESC' },
    });
  }

  async create(dto: CreatePaymentDto): Promise<PaymentEntity> {
    await this.subscriptionsService.findOne(dto.subscriptionId);
    const payment = this.paymentRepo.create({
      ...dto,
      status: PaymentStatus.PENDING,
      paidAt: null,
    });
    return this.paymentRepo.save(payment);
  }

  /**
   * Транзакційне оновлення платежу.
   * Якщо статус змінюється на PAID — також активуємо підписку
   * і записуємо paidAt. Відкат при будь-якій помилці.
   */
  async update(id: string, dto: UpdatePaymentDto): Promise<PaymentEntity> {
    return this.dataSource.transaction(async (manager) => {
      const payment = await manager.findOne(PaymentEntity, {
        where: { id },
        relations: ['subscription'],
      });
      if (!payment) throw new NotFoundException(`Платіж з id "${id}" не знайдено`);

      if (dto.status === PaymentStatus.PAID && payment.status !== PaymentStatus.PAID) {
        payment.paidAt = new Date();

        // Активуємо підписку, якщо вона ще не активна
        if (payment.subscription?.status !== SubscriptionStatus.ACTIVE) {
          await manager.update(
            require('../subscriptions/subscription.entity').SubscriptionEntity,
            payment.subscriptionId,
            { status: SubscriptionStatus.ACTIVE },
          );
        }
      }

      Object.assign(payment, { status: dto.status });
      return manager.save(payment);
    });
  }

  async remove(id: string): Promise<void> {
    const payment = await this.findOne(id);
    await this.paymentRepo.remove(payment);
  }
}
