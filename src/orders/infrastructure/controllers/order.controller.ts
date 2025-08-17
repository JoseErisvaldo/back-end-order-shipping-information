import { Controller, Get, Param } from '@nestjs/common';
import { GetOrdersUseCase } from '../../application/use-cases/get-orders.usecase';
import { GetOrderByIdUseCase } from '../../application/use-cases/get-order-by-id.usecase';
import { Order } from 'src/modules/receivers/ReceiverDelivery/entities/order.entity';

@Controller('service_orders')
export class OrderController {
  constructor(
    private readonly getOrdersUseCase: GetOrdersUseCase,
    private readonly getOrderByIdUseCase: GetOrderByIdUseCase,
  ) {}

  @Get()
  async findAll(): Promise<Order[]> {
    return this.getOrdersUseCase.execute();
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<Order> {
    return this.getOrderByIdUseCase.execute(id);
  }
}
