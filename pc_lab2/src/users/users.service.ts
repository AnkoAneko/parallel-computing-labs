import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { User } from './user.model';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  private users: Map<string, User> = new Map();

  findAll(): User[] {
    return Array.from(this.users.values());
  }

  findOne(id: string): User {
    const user = this.users.get(id);
    if (!user) {
      throw new NotFoundException(`User with id "${id}" not found`);
    }
    return user;
  }

  create(dto: CreateUserDto): User {
    const emailExists = Array.from(this.users.values()).some(
      (u) => u.email === dto.email,
    );
    if (emailExists) {
      throw new ConflictException(`User with email "${dto.email}" already exists`);
    }

    const user = new User({
      id: uuidv4(),
      name: dto.name,
      email: dto.email,
      createdAt: new Date(),
    });

    this.users.set(user.id, user);
    return user;
  }

  update(id: string, dto: UpdateUserDto): User {
    const user = this.findOne(id);

    if (dto.email && dto.email !== user.email) {
      const emailExists = Array.from(this.users.values()).some(
        (u) => u.email === dto.email,
      );
      if (emailExists) {
        throw new ConflictException(`User with email "${dto.email}" already exists`);
      }
    }

    const updated = new User({ ...user, ...dto });
    this.users.set(id, updated);
    return updated;
  }

  remove(id: string): void {
    this.findOne(id);
    this.users.delete(id);
  }
}
