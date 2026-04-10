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
import { PlansService } from './plans.service';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { SubscriptionPlan } from './plan.model';

@ApiTags('plans')
@Controller('plans')
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  @Get()
  @ApiOperation({ summary: 'Отримати всі плани підписок' })
  @ApiResponse({ status: 200, description: 'Список планів' })
  findAll(): SubscriptionPlan[] {
    return this.plansService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати план за ID' })
  @ApiResponse({ status: 200, description: 'План знайдено' })
  @ApiResponse({ status: 404, description: 'План не знайдено' })
  findOne(@Param('id') id: string): SubscriptionPlan {
    return this.plansService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Створити новий план підписки' })
  @ApiResponse({ status: 201, description: 'План створено' })
  @ApiResponse({ status: 409, description: 'План з такою назвою вже існує' })
  create(@Body() dto: CreatePlanDto): SubscriptionPlan {
    return this.plansService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Оновити план підписки' })
  @ApiResponse({ status: 200, description: 'План оновлено' })
  @ApiResponse({ status: 404, description: 'План не знайдено' })
  update(@Param('id') id: string, @Body() dto: UpdatePlanDto): SubscriptionPlan {
    return this.plansService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити план підписки' })
  @ApiResponse({ status: 204, description: 'План видалено' })
  @ApiResponse({ status: 404, description: 'План не знайдено' })
  remove(@Param('id') id: string): void {
    return this.plansService.remove(id);
  }
}
