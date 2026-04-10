import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './user.model';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Отримати всіх користувачів' })
  @ApiResponse({ status: 200, description: 'Список користувачів' })
  findAll(): User[] {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати користувача за ID' })
  @ApiResponse({ status: 200, description: 'Користувач знайдений' })
  @ApiResponse({ status: 404, description: 'Користувача не знайдено' })
  findOne(@Param('id') id: string): User {
    return this.usersService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Створити нового користувача' })
  @ApiResponse({ status: 201, description: 'Користувача створено' })
  @ApiResponse({ status: 409, description: 'Email вже використовується' })
  create(@Body() dto: CreateUserDto): User {
    return this.usersService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Оновити користувача' })
  @ApiResponse({ status: 200, description: 'Користувача оновлено' })
  @ApiResponse({ status: 404, description: 'Користувача не знайдено' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto): User {
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити користувача' })
  @ApiResponse({ status: 204, description: 'Користувача видалено' })
  @ApiResponse({ status: 404, description: 'Користувача не знайдено' })
  remove(@Param('id') id: string): void {
    return this.usersService.remove(id);
  }
}
