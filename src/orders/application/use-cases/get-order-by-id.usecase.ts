import {
  Injectable,
  NotFoundException,
  BadRequestException, // Importe o BadRequestException
} from '@nestjs/common';
import { OrderRepository } from '../../domain/repositories/order.repository';
import { OrderEntity } from '../../../modules/receivers/ReceiverDelivery/entities/order-entity';
// ...

@Injectable()
export class GetOrderByIdUseCase {
  constructor(private readonly orderRepository: OrderRepository) {}

  async execute(id: string): Promise<OrderEntity> {
    // 1. Converter a string para número
    const idLegacy = parseInt(id, 10);

    // 2. Validar se a conversão foi bem-sucedida
    if (isNaN(idLegacy)) {
      throw new BadRequestException('Order ID must be a number.');
    }

    // 3. Chamar o repositório com o tipo correto (number)
    const order = await this.orderRepository.findById(idLegacy);

    if (!order) {
      throw new NotFoundException(`Order with ID ${idLegacy} not found`);
    }
    return order;
  }
}