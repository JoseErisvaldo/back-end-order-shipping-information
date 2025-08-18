import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderController } from './infrastructure/controllers/order.controller';
import { TypeOrmOrderRepository } from './infrastructure/repositories/typeorm-order.repository';
import { GetOrdersUseCase } from './application/use-cases/get-orders.usecase';
import { GetOrderByIdUseCase } from './application/use-cases/get-order-by-id.usecase';
import { OrderRepository } from './domain/repositories/order.repository';
import { OrderEntity } from 'src/modules/receivers/ReceiverDelivery/entities/order-entity';

@Module({
  imports: [TypeOrmModule.forFeature([OrderEntity])],
  controllers: [OrderController],
  providers: [
    GetOrdersUseCase,
    GetOrderByIdUseCase,
    {
      provide: OrderRepository,
      useClass: TypeOrmOrderRepository,
    },
  ],
})
export class OrdersModule {}
