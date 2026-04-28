import { Injectable, Logger, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface RemotePlan {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  description: string;
  createdAt: string;
}

@Injectable()
export class CatalogClient {
  private readonly logger = new Logger(CatalogClient.name);
  private readonly baseUrl: string;

  constructor(private readonly http: HttpService) {
    this.baseUrl = process.env.CATALOG_SERVICE_URL || 'http://localhost:3002';
  }

  async findOne(planId: string): Promise<RemotePlan> {
    try {
      const { data } = await firstValueFrom(
        this.http.get<RemotePlan>(`${this.baseUrl}/plans/${planId}`),
      );
      return data;
    } catch (err: any) {
      if (err?.response?.status === 404) {
        throw new NotFoundException(`План з id "${planId}" не знайдено (catalog-service)`);
      }
      this.logger.error(`catalog-service недоступний: ${err.message}`);
      throw new ServiceUnavailableException(
        'Catalog Service наразі недоступний. Спробуйте пізніше.',
      );
    }
  }
}
