import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { PlansService } from '../plans/plans.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { PaymentsService } from '../payments/payments.service';
import { PaymentStatus } from '../payments/payment.model';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(
    private readonly usersService: UsersService,
    private readonly plansService: PlansService,
    private readonly subscriptionsService: SubscriptionsService,
    private readonly paymentsService: PaymentsService,
  ) {}

  async onApplicationBootstrap() {
    await this.seed();
  }

  private async seed() {
    // --- Plans ---
    const basicPlan = this.plansService.create({
      name: 'Basic',
      price: 4.99,
      durationDays: 30,
      description: 'Базовий доступ до платформи',
    });

    const proPlan = this.plansService.create({
      name: 'Pro',
      price: 9.99,
      durationDays: 30,
      description: 'Розширений доступ з пріоритетною підтримкою',
    });

    const enterprisePlan = this.plansService.create({
      name: 'Enterprise',
      price: 29.99,
      durationDays: 365,
      description: 'Корпоративний план з необмеженим доступом',
    });

    // --- Users ---
    const user1 = this.usersService.create({
      name: 'Андрій Коваленко',
      email: 'andrii@example.com',
    });

    const user2 = this.usersService.create({
      name: 'Олена Шевченко',
      email: 'olena@example.com',
    });

    const user3 = this.usersService.create({
      name: 'Максим Бондаренко',
      email: 'maksym@example.com',
    });

    // --- Subscriptions ---
    const sub1 = this.subscriptionsService.create({
      userId: user1.id,
      planId: proPlan.id,
    });

    const sub2 = this.subscriptionsService.create({
      userId: user2.id,
      planId: basicPlan.id,
    });

    const sub3 = this.subscriptionsService.create({
      userId: user3.id,
      planId: enterprisePlan.id,
    });

    // --- Payments ---
    const payment1 = this.paymentsService.create({
      subscriptionId: sub1.id,
      amount: proPlan.price,
    });
    this.paymentsService.update(payment1.id, { status: PaymentStatus.PAID });

    const payment2 = this.paymentsService.create({
      subscriptionId: sub2.id,
      amount: basicPlan.price,
    });
    this.paymentsService.update(payment2.id, { status: PaymentStatus.PAID });

    // sub3 has a pending payment
    this.paymentsService.create({
      subscriptionId: sub3.id,
      amount: enterprisePlan.price,
    });

    console.log('✅ Seed дані завантажено:');
    console.log(`   👤 Користувачів: 3`);
    console.log(`   📋 Планів: 3 (Basic, Pro, Enterprise)`);
    console.log(`   🔔 Підписок: 3`);
    console.log(`   💳 Платежів: 3 (2 оплачені, 1 очікує)`);
  }
}
