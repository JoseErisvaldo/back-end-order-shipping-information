import { OrderEntity } from 'src/modules/receivers/ReceiverDelivery/entities/order-entity';

export abstract class OrderRepository {
  abstract findAll(): Promise<OrderEntity[]>;
  abstract findById(id: string): Promise<OrderEntity | null>;
}
