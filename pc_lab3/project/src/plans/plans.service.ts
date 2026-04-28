import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { SubscriptionPlanEntity } from './plan.entity';
import { CreatePlanDto, FilterPlansDto, UpdatePlanDto } from './dto/plan.dto';
import { PaginatedResponse } from '../common/dto/pagination.dto';

@Injectable()
export class PlansService {
  constructor(
    @InjectRepository(SubscriptionPlanEntity)
    private readonly planRepo: Repository<SubscriptionPlanEntity>,
  ) {}

  async findAll(filter: FilterPlansDto): Promise<PaginatedResponse<SubscriptionPlanEntity>> {
    const where: any = {};
    if (filter.name) where.name = ILike(`%${filter.name}%`);

    // Фільтрація за ціновим діапазоном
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

    return new PaginatedResponse(data, total, filter.page ?? 1, filter.limit ?? 10);
  }

  async findOne(id: string): Promise<SubscriptionPlanEntity> {
    const plan = await this.planRepo.findOne({ where: { id } });
    if (!plan) throw new NotFoundException(`План з id "${id}" не знайдено`);
    return plan;
  }

  async create(dto: CreatePlanDto): Promise<SubscriptionPlanEntity> {
    const exists = await this.planRepo.findOne({ where: { name: dto.name } });
    if (exists) throw new ConflictException(`План з назвою "${dto.name}" вже існує`);

    const plan = this.planRepo.create({ ...dto, description: dto.description ?? '' });
    return this.planRepo.save(plan);
  }

  async update(id: string, dto: UpdatePlanDto): Promise<SubscriptionPlanEntity> {
    const plan = await this.findOne(id);

    if (dto.name && dto.name !== plan.name) {
      const exists = await this.planRepo.findOne({ where: { name: dto.name } });
      if (exists) throw new ConflictException(`План з назвою "${dto.name}" вже існує`);
    }

    Object.assign(plan, dto);
    return this.planRepo.save(plan);
  }

  async remove(id: string): Promise<void> {
    const plan = await this.findOne(id);
    await this.planRepo.remove(plan);
  }
}
