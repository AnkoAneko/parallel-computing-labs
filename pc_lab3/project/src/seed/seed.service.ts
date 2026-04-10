import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { PlansService } from '../plans/plans.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { PaymentsService } from '../payments/payments.service';
import { PaymentStatus } from '../payments/payment.entity';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    private readonly usersService: UsersService,
    private readonly plansService: PlansService,
    private readonly subscriptionsService: SubscriptionsService,
    private readonly paymentsService: PaymentsService,
  ) {}

  async onApplicationBootstrap() {
    const count = await this.userRepo.count();
    if (count > 0) {
      this.logger.log('База даних вже містить дані — seed пропущено');
      return;
    }
    await this.seed();
  }

  private async seed() {
    this.logger.log('Завантаження початкових даних...');

    // Плани
    const basicPlan      = await this.plansService.create({ name: 'Basic',      price: 4.99,  durationDays: 30,  description: 'Базовий доступ до платформи' });
    const proPlan        = await this.plansService.create({ name: 'Pro',        price: 9.99,  durationDays: 30,  description: 'Розширений доступ з пріоритетною підтримкою' });
    const enterprisePlan = await this.plansService.create({ name: 'Enterprise', price: 29.99, durationDays: 365, description: 'Корпоративний план з необмеженим доступом' });

    // Користувачі
    const user1 = await this.usersService.create({ name: 'Андрій Коваленко',   email: 'andrii@example.com' });
    const user2 = await this.usersService.create({ name: 'Олена Шевченко',     email: 'olena@example.com' });
    const user3 = await this.usersService.create({ name: 'Максим Бондаренко',  email: 'maksym@example.com' });

    // Підписки (транзакційно створюють і перший платіж)
    const sub1 = await this.subscriptionsService.create({ userId: user1.id, planId: proPlan.id });
    const sub2 = await this.subscriptionsService.create({ userId: user2.id, planId: basicPlan.id });
    const sub3 = await this.subscriptionsService.create({ userId: user3.id, planId: enterprisePlan.id });

    // Позначаємо перші два платежі як оплачені
    const [payment1] = await this.paymentsService.findBySubscription(sub1.id);
    const [payment2] = await this.paymentsService.findBySubscription(sub2.id);
    await this.paymentsService.update(payment1.id, { status: PaymentStatus.PAID });
    await this.paymentsService.update(payment2.id, { status: PaymentStatus.PAID });

    this.logger.log('✅ Seed дані завантажено:');
    this.logger.log('   👤 Користувачів: 3');
    this.logger.log('   📋 Планів: 3 (Basic, Pro, Enterprise)');
    this.logger.log('   🔔 Підписок: 3');
    this.logger.log('   💳 Платежів: 3 (2 оплачені, 1 очікує)');
  }
}
