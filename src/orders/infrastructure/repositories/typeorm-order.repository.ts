import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderRepository } from '../../domain/repositories/order.repository';
import { OrderEntity } from 'src/modules/receivers/ReceiverDelivery/entities/order-entity';

@Injectable()
export class TypeOrmOrderRepository implements OrderRepository {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly repo: Repository<OrderEntity>,
  ) {}

  async findAll(): Promise<OrderEntity[]> {
    return this.repo.find();
  }

  async findById(idLegacy: number): Promise<OrderEntity | null> {
    return this.repo.findOne({ where: { idLegacy } });
  }
}
