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
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { Payment } from './payment.model';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get()
  @ApiOperation({ summary: 'Отримати всі платежі' })
  @ApiResponse({ status: 200, description: 'Список платежів' })
  findAll(): Payment[] {
    return this.paymentsService.findAll();
  }

  @Get('subscription/:subscriptionId')
  @ApiOperation({ summary: 'Отримати платежі за підпискою' })
  @ApiResponse({ status: 200, description: 'Платежі підписки' })
  @ApiResponse({ status: 404, description: 'Підписку не знайдено' })
  findBySubscription(@Param('subscriptionId') subscriptionId: string): Payment[] {
    return this.paymentsService.findBySubscription(subscriptionId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати платіж за ID' })
  @ApiResponse({ status: 200, description: 'Платіж знайдено' })
  @ApiResponse({ status: 404, description: 'Платіж не знайдено' })
  findOne(@Param('id') id: string): Payment {
    return this.paymentsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Створити платіж' })
  @ApiResponse({ status: 201, description: 'Платіж створено' })
  @ApiResponse({ status: 404, description: 'Підписку не знайдено' })
  create(@Body() dto: CreatePaymentDto): Payment {
    return this.paymentsService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Оновити статус платежу' })
  @ApiResponse({ status: 200, description: 'Платіж оновлено' })
  @ApiResponse({ status: 404, description: 'Платіж не знайдено' })
  update(@Param('id') id: string, @Body() dto: UpdatePaymentDto): Payment {
    return this.paymentsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити платіж' })
  @ApiResponse({ status: 204, description: 'Платіж видалено' })
  @ApiResponse({ status: 404, description: 'Платіж не знайдено' })
  remove(@Param('id') id: string): void {
    return this.paymentsService.remove(id);
  }
}
