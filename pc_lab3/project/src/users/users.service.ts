import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { UserEntity } from './user.entity';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { FilterUsersDto } from './dto/filter-users.dto';
import { PaginatedResponse } from '../common/dto/pagination.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {}

  async findAll(filter: FilterUsersDto): Promise<PaginatedResponse<UserEntity>> {
    const where: any = {};
    if (filter.name)  where.name  = ILike(`%${filter.name}%`);
    if (filter.email) where.email = ILike(`%${filter.email}%`);

    const [data, total] = await this.userRepo.findAndCount({
      where,
      order: { [filter.sortBy ?? 'createdAt']: filter.order ?? 'DESC' },
      skip:  filter.skip,
      take:  filter.limit ?? 10,
    });

    return new PaginatedResponse(data, total, filter.page ?? 1, filter.limit ?? 10);
  }

  async findOne(id: string): Promise<UserEntity> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`Користувача з id "${id}" не знайдено`);
    return user;
  }

  async create(dto: CreateUserDto): Promise<UserEntity> {
    const exists = await this.userRepo.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException(`Email "${dto.email}" вже використовується`);

    const user = this.userRepo.create(dto);
    return this.userRepo.save(user);
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserEntity> {
    const user = await this.findOne(id);

    if (dto.email && dto.email !== user.email) {
      const exists = await this.userRepo.findOne({ where: { email: dto.email } });
      if (exists) throw new ConflictException(`Email "${dto.email}" вже використовується`);
    }

    Object.assign(user, dto);
    return this.userRepo.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepo.remove(user);
  }
}
