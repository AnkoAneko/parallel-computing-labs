export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
}

export class Payment {
  id: string;
  subscriptionId: string;
  amount: number;
  status: PaymentStatus;
  paidAt: Date | null;
  createdAt: Date;

  constructor(partial: Partial<Payment>) {
    Object.assign(this, partial);
  }
}
