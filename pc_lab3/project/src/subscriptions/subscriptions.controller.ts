import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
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
  @ApiOperation({ summary: 'Отримати всі підписки (фільтрація за userId, planId, status; пагінація; сортування)' })
  @ApiResponse({ status: 200, description: 'Список підписок' })
  findAll(@Query() filter: FilterSubscriptionsDto) {
    return this.subscriptionsService.findAll(filter);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Отримати підписки користувача' })
  @ApiResponse({ status: 200, description: 'Підписки користувача' })
  @ApiResponse({ status: 404, description: 'Користувача не знайдено' })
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
  @ApiOperation({ summary: 'Створити підписку (транзакційно: підписка + перший платіж)' })
  @ApiResponse({ status: 201, description: 'Підписку створено' })
  @ApiResponse({ status: 404, description: 'Користувача або план не знайдено' })
  create(@Body() dto: CreateSubscriptionDto) {
    return this.subscriptionsService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Оновити статус підписки (PUT)' })
  @ApiResponse({ status: 200, description: 'Підписку оновлено' })
  @ApiResponse({ status: 404, description: 'Підписку не знайдено' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSubscriptionDto,
  ) {
    return this.subscriptionsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити підписку (DELETE) — каскадно видаляє платежі' })
  @ApiResponse({ status: 204, description: 'Підписку видалено' })
  @ApiResponse({ status: 404, description: 'Підписку не знайдено' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.subscriptionsService.remove(id);
  }
}
