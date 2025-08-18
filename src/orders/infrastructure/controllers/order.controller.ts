import { Controller, Get, Param } from '@nestjs/common';
import { GetOrdersUseCase } from '../../application/use-cases/get-orders.usecase';
import { GetOrderByIdUseCase } from '../../application/use-cases/get-order-by-id.usecase';
import { OrderEntity } from 'src/modules/receivers/ReceiverDelivery/entities/order-entity';

@Controller('service_orders')
export class OrderController {
  constructor(
    private readonly getOrdersUseCase: GetOrdersUseCase,
    private readonly getOrderByIdUseCase: GetOrderByIdUseCase,
  ) {}

  @Get()
  async findAll(): Promise<OrderEntity[]> {
    return this.getOrdersUseCase.execute();
  }

  @Get(':idLegacy')
  async findById(@Param('idLegacy') idLegacy: string): Promise<OrderEntity> {
    return this.getOrderByIdUseCase.execute(idLegacy);
  }
}
