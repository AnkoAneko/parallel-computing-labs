import { Injectable, Logger, ServiceUnavailableException, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface RemoteUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

@Injectable()
export class UserClient {
  private readonly logger = new Logger(UserClient.name);
  private readonly baseUrl: string;

  constructor(private readonly http: HttpService) {
    this.baseUrl = process.env.USER_SERVICE_URL || 'http://localhost:3001';
  }

  async findOne(userId: string): Promise<RemoteUser> {
    try {
      const { data } = await firstValueFrom(
        this.http.get<RemoteUser>(`${this.baseUrl}/users/${userId}`),
      );
      return data;
    } catch (err: any) {
      if (err?.response?.status === 404) {
        throw new NotFoundException(`Користувача з id "${userId}" не знайдено (user-service)`);
      }
      this.logger.error(`user-service недоступний: ${err.message}`);
      throw new ServiceUnavailableException(
        'User Service наразі недоступний. Спробуйте пізніше.',
      );
    }
  }
}
