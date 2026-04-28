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
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { Subscription } from './subscription.model';

@ApiTags('subscriptions')
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get()
  @ApiOperation({ summary: 'Отримати всі підписки' })
  @ApiResponse({ status: 200, description: 'Список підписок' })
  findAll(): Subscription[] {
    return this.subscriptionsService.findAll();
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Отримати підписки користувача' })
  @ApiResponse({ status: 200, description: 'Підписки користувача' })
  @ApiResponse({ status: 404, description: 'Користувача не знайдено' })
  findByUser(@Param('userId') userId: string): Subscription[] {
    return this.subscriptionsService.findByUser(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати підписку за ID' })
  @ApiResponse({ status: 200, description: 'Підписку знайдено' })
  @ApiResponse({ status: 404, description: 'Підписку не знайдено' })
  findOne(@Param('id') id: string): Subscription {
    return this.subscriptionsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Створити підписку' })
  @ApiResponse({ status: 201, description: 'Підписку створено' })
  @ApiResponse({ status: 404, description: 'Користувача або план не знайдено' })
  create(@Body() dto: CreateSubscriptionDto): Subscription {
    return this.subscriptionsService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Оновити підписку' })
  @ApiResponse({ status: 200, description: 'Підписку оновлено' })
  @ApiResponse({ status: 404, description: 'Підписку не знайдено' })
  update(@Param('id') id: string, @Body() dto: UpdateSubscriptionDto): Subscription {
    return this.subscriptionsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити підписку' })
  @ApiResponse({ status: 204, description: 'Підписку видалено' })
  @ApiResponse({ status: 404, description: 'Підписку не знайдено' })
  remove(@Param('id') id: string): void {
    return this.subscriptionsService.remove(id);
  }
}
