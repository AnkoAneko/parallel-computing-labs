import { Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Payment, PaymentStatus } from './payment.model';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

@Injectable()
export class PaymentsService {
  private payments: Map<string, Payment> = new Map();

  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  findAll(): Payment[] {
    return Array.from(this.payments.values());
  }

  findOne(id: string): Payment {
    const payment = this.payments.get(id);
    if (!payment) {
      throw new NotFoundException(`Payment with id "${id}" not found`);
    }
    return payment;
  }

  findBySubscription(subscriptionId: string): Payment[] {
    // validate subscription exists
    this.subscriptionsService.findOne(subscriptionId);
    return Array.from(this.payments.values()).filter(
      (p) => p.subscriptionId === subscriptionId,
    );
  }

  create(dto: CreatePaymentDto): Payment {
    // validate subscription exists
    this.subscriptionsService.findOne(dto.subscriptionId);

    const payment = new Payment({
      id: uuidv4(),
      subscriptionId: dto.subscriptionId,
      amount: dto.amount,
      status: PaymentStatus.PENDING,
      paidAt: null,
      createdAt: new Date(),
    });

    this.payments.set(payment.id, payment);
    return payment;
  }

  update(id: string, dto: UpdatePaymentDto): Payment {
    const payment = this.findOne(id);

    const paidAt =
      dto.status === PaymentStatus.PAID ? new Date() : payment.paidAt;

    const updated = new Payment({ ...payment, ...dto, paidAt });
    this.payments.set(id, updated);
    return updated;
  }

  remove(id: string): void {
    this.findOne(id);
    this.payments.delete(id);
  }
}
