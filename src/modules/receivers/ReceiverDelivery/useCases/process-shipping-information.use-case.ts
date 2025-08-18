import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderEntity } from '../entities/order-entity';

@Injectable()
export class ProcessShippingInformationUseCase {
  private readonly logger = new Logger(ProcessShippingInformationUseCase.name);

  constructor(
    @InjectRepository(OrderEntity)
    private readonly repo: Repository<OrderEntity>,
  ) {}

  async execute(raw: OrderEntity) {
    const parsedPayload =
      typeof raw.payload === 'string' ? JSON.parse(raw.payload) : raw.payload;

    if (!parsedPayload.idLegacy) {
      throw new Error('idLegacy é obrigatório');
    }

    let serviceOrder = await this.repo.findOne({
      where: { id_legacy: parsedPayload.idLegacy },
    });

    if (serviceOrder) {
      Object.assign(serviceOrder, {
        id_service: raw.id_service,
        edi: parsedPayload.edi ?? null,
        operational: parsedPayload.operational ?? null,
        rules: parsedPayload.rules ?? null,
        previous_cargo_documents:
          parsedPayload.previous_cargo_documents ?? null,
        delivery_info: parsedPayload.delivery_info ?? null,
        payload: parsedPayload,
      });
      await this.repo.save(serviceOrder);
      this.logger.debug(
        `ServiceOrder idLegacy=${parsedPayload.idLegacy} atualizada`,
      );
    } else {
      serviceOrder = this.repo.create({
        id_service: raw.id_service,
        id_legacy: parsedPayload.idLegacy,
        edi: parsedPayload.edi ?? null,
        operational: parsedPayload.operational ?? null,
        rules: parsedPayload.rules ?? null,
        previous_cargo_documents:
          parsedPayload.previous_cargo_documents ?? null,
        delivery_info: parsedPayload.delivery_info ?? null,
        payload: parsedPayload,
      });
      await this.repo.save(serviceOrder);
      this.logger.debug(
        `ServiceOrder idLegacy=${parsedPayload.idLegacy} criado`,
      );
    }

    return serviceOrder;
  }
}
