export class SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  description: string;
  createdAt: Date;

  constructor(partial: Partial<SubscriptionPlan>) {
    Object.assign(this, partial);
  }
}
