import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus,
  Param, ParseUUIDPipe, Post, Put, Query,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SubscriptionsService } from './subscriptions.service';
import {
  CreateSubscriptionDto,
  FilterSubscriptionsDto,
  UpdateSubscriptionDto,
} from './dto/subscription.dto';

@ApiTags('subscriptions')
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get()
  @ApiOperation({ summary: 'Отримати всі підписки (фільтрація, пагінація, сортування)' })
  @ApiResponse({ status: 200, description: 'Список підписок' })
  findAll(@Query() filter: FilterSubscriptionsDto) {
    return this.subscriptionsService.findAll(filter);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Підписки користувача (виклик user-service для перевірки існування)' })
  @ApiResponse({ status: 200, description: 'Підписки користувача' })
  @ApiResponse({ status: 404, description: 'Користувача не знайдено' })
  @ApiResponse({ status: 503, description: 'User Service недоступний' })
  findByUser(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.subscriptionsService.findByUser(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати підписку за ID' })
  @ApiResponse({ status: 200, description: 'Підписку знайдено' })
  @ApiResponse({ status: 404, description: 'Підписку не знайдено' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.subscriptionsService.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Створити підписку',
    description:
      'Транзакційне створення підписки + першого платежу.\n\n' +
      '**Міжсервісні виклики:**\n' +
      '- `user-service` — перевірка існування користувача\n' +
      '- `catalog-service` — отримання ціни та тривалості плану',
  })
  @ApiResponse({ status: 201, description: 'Підписку створено' })
  @ApiResponse({ status: 404, description: 'Користувача або план не знайдено' })
  @ApiResponse({ status: 503, description: 'User Service або Catalog Service недоступний' })
  create(@Body() dto: CreateSubscriptionDto) {
    return this.subscriptionsService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Оновити статус підписки' })
  @ApiResponse({ status: 200, description: 'Підписку оновлено' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSubscriptionDto,
  ) {
    return this.subscriptionsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити підписку (каскадно видаляє платежі)' })
  @ApiResponse({ status: 204, description: 'Підписку видалено' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.subscriptionsService.remove(id);
  }
}
