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
import { PaymentsService } from './payments.service';
import {
  CreatePaymentDto,
  FilterPaymentsDto,
  UpdatePaymentDto,
} from './dto/payment.dto';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get()
  @ApiOperation({ summary: 'Отримати всі платежі (фільтрація за subscriptionId, status, amount; пагінація; сортування)' })
  @ApiResponse({ status: 200, description: 'Список платежів' })
  findAll(@Query() filter: FilterPaymentsDto) {
    return this.paymentsService.findAll(filter);
  }

  @Get('subscription/:subscriptionId')
  @ApiOperation({ summary: 'Отримати платежі за підпискою' })
  @ApiResponse({ status: 200, description: 'Платежі підписки' })
  @ApiResponse({ status: 404, description: 'Підписку не знайдено' })
  findBySubscription(@Param('subscriptionId', ParseUUIDPipe) subscriptionId: string) {
    return this.paymentsService.findBySubscription(subscriptionId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати платіж за ID' })
  @ApiResponse({ status: 200, description: 'Платіж знайдено' })
  @ApiResponse({ status: 404, description: 'Платіж не знайдено' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.paymentsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Створити платіж' })
  @ApiResponse({ status: 201, description: 'Платіж створено' })
  @ApiResponse({ status: 404, description: 'Підписку не знайдено' })
  create(@Body() dto: CreatePaymentDto) {
    return this.paymentsService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Оновити статус платежу (PUT) — транзакційно активує підписку при PAID' })
  @ApiResponse({ status: 200, description: 'Платіж оновлено' })
  @ApiResponse({ status: 404, description: 'Платіж не знайдено' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePaymentDto,
  ) {
    return this.paymentsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити платіж (DELETE)' })
  @ApiResponse({ status: 204, description: 'Платіж видалено' })
  @ApiResponse({ status: 404, description: 'Платіж не знайдено' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.paymentsService.remove(id);
  }
}
