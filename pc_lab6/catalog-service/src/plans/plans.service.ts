import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, ILike, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { SubscriptionPlanEntity } from './plan.entity';
import { CreatePlanDto, FilterPlansDto, UpdatePlanDto } from './dto/plan.dto';
import { PaginatedResponse } from '../common/dto/pagination.dto';

const CACHE_ALL_PREFIX = 'plans:all:';
const CACHE_ONE_PREFIX = 'plans:one:';
const CACHE_TTL_ALL  = 30_000;  // 30 секунд — список часто змінюється
const CACHE_TTL_ONE  = 120_000; // 120 секунд — окремий план змінюється рідше

@Injectable()
export class PlansService {
  constructor(
    @InjectRepository(SubscriptionPlanEntity)
    private readonly planRepo: Repository<SubscriptionPlanEntity>,
    @Inject(CACHE_MANAGER)
    private readonly cache: Cache,
  ) {}

  // ── Утиліти кешування ──────────────────────────────────────────────────────

  /** Видаляє всі ключі кешу списку планів (після create/update/delete) */
  private async invalidateListCache(): Promise<void> {
    const store = this.cache.store as any;
    if (typeof store.keys === 'function') {
      const keys: string[] = await store.keys(`${CACHE_ALL_PREFIX}*`);
      await Promise.all(keys.map((k) => this.cache.del(k)));
    }
  }

  /** Видаляє кеш конкретного плану */
  private async invalidateOneCache(id: string): Promise<void> {
    await this.cache.del(`${CACHE_ONE_PREFIX}${id}`);
  }

  // ── CRUD ───────────────────────────────────────────────────────────────────

  async findAll(filter: FilterPlansDto): Promise<PaginatedResponse<SubscriptionPlanEntity>> {
    const cacheKey = `${CACHE_ALL_PREFIX}${JSON.stringify(filter)}`;

    const cached = await this.cache.get<PaginatedResponse<SubscriptionPlanEntity>>(cacheKey);
    if (cached) {
      return cached;
    }

    const where: any = {};
    if (filter.name) where.name = ILike(`%${filter.name}%`);

    if (filter.minPrice !== undefined && filter.maxPrice !== undefined) {
      where.price = Between(filter.minPrice, filter.maxPrice);
    } else if (filter.minPrice !== undefined) {
      where.price = MoreThanOrEqual(filter.minPrice);
    } else if (filter.maxPrice !== undefined) {
      where.price = LessThanOrEqual(filter.maxPrice);
    }

    const [data, total] = await this.planRepo.findAndCount({
      where,
      order: { [filter.sortBy ?? 'createdAt']: filter.order ?? 'ASC' },
      skip:  filter.skip,
      take:  filter.limit ?? 10,
    });

    const result = new PaginatedResponse(data, total, filter.page ?? 1, filter.limit ?? 10);
    await this.cache.set(cacheKey, result, CACHE_TTL_ALL);
    return result;
  }

  async findOne(id: string): Promise<SubscriptionPlanEntity> {
    const cacheKey = `${CACHE_ONE_PREFIX}${id}`;

    const cached = await this.cache.get<SubscriptionPlanEntity>(cacheKey);
    if (cached) {
      return cached;
    }

    const plan = await this.planRepo.findOne({ where: { id } });
    if (!plan) throw new NotFoundException(`План з id "${id}" не знайдено`);

    await this.cache.set(cacheKey, plan, CACHE_TTL_ONE);
    return plan;
  }

  async create(dto: CreatePlanDto): Promise<SubscriptionPlanEntity> {
    const exists = await this.planRepo.findOne({ where: { name: dto.name } });
    if (exists) throw new ConflictException(`План з назвою "${dto.name}" вже існує`);

    const plan = this.planRepo.create({ ...dto, description: dto.description ?? '' });
    const saved = await this.planRepo.save(plan);

    // Інвалідація кешу списку після створення
    await this.invalidateListCache();
    return saved;
  }

  async update(id: string, dto: UpdatePlanDto): Promise<SubscriptionPlanEntity> {
    const plan = await this.findOne(id);
    if (dto.name && dto.name !== plan.name) {
      const exists = await this.planRepo.findOne({ where: { name: dto.name } });
      if (exists) throw new ConflictException(`План з назвою "${dto.name}" вже існує`);
    }
    Object.assign(plan, dto);
    const saved = await this.planRepo.save(plan);

    // Інвалідація кешу конкретного плану та списку після оновлення
    await this.invalidateOneCache(id);
    await this.invalidateListCache();
    return saved;
  }

  async remove(id: string): Promise<void> {
    const plan = await this.findOne(id);
    await this.planRepo.remove(plan);

    // Інвалідація кешу після видалення
    await this.invalidateOneCache(id);
    await this.invalidateListCache();
  }
}
