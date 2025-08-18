import { OrderEntity } from 'src/modules/receivers/ReceiverDelivery/entities/order-entity';

export abstract class OrderRepository {
  abstract findAll(): Promise<OrderEntity[]>;
  abstract findById(idLegacy: number): Promise<OrderEntity | null>;
}
