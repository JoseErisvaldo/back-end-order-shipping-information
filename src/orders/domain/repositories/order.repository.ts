import { Order } from 'src/modules/receivers/ReceiverDelivery/entities/order.entity';

export abstract class OrderRepository {
  abstract findAll(): Promise<Order[]>;
  abstract findById(id: string): Promise<Order | null>;
}
