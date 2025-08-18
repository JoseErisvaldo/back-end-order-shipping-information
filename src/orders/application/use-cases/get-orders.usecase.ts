import { Injectable } from '@nestjs/common';
import { OrderRepository } from '../../domain/repositories/order.repository';
import { OrderEntity } from 'src/modules/receivers/ReceiverDelivery/entities/order-entity';

@Injectable()
export class GetOrdersUseCase {
  constructor(private readonly orderRepository: OrderRepository) {}

  async execute(): Promise<OrderEntity[]> {
    return this.orderRepository.findAll();
  }
}
