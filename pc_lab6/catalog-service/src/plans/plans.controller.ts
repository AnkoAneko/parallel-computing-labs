import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus,
  Param, ParseUUIDPipe, Post, Put, Query,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PlansService } from './plans.service';
import { CreatePlanDto, FilterPlansDto, UpdatePlanDto } from './dto/plan.dto';

@ApiTags('plans')
@Controller('plans')
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  @Get()
  @ApiOperation({ summary: 'Отримати всі плани (фільтрація, пагінація, сортування). Кешується 30с.' })
  @ApiResponse({ status: 200, description: 'Список планів' })
  findAll(@Query() filter: FilterPlansDto) {
    return this.plansService.findAll(filter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати план за ID. Кешується 120с.' })
  @ApiResponse({ status: 200, description: 'План знайдено' })
  @ApiResponse({ status: 404, description: 'План не знайдено' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.plansService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Створити новий план підписки (інвалідує кеш списку)' })
  @ApiResponse({ status: 201, description: 'План створено' })
  @ApiResponse({ status: 409, description: 'Назва вже зайнята' })
  create(@Body() dto: CreatePlanDto) {
    return this.plansService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Оновити план підписки (інвалідує кеш плану та списку)' })
  @ApiResponse({ status: 200, description: 'План оновлено' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePlanDto) {
    return this.plansService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити план підписки (інвалідує кеш плану та списку)' })
  @ApiResponse({ status: 204, description: 'План видалено' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.plansService.remove(id);
  }
}
