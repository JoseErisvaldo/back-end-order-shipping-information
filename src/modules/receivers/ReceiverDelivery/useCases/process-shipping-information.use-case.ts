import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderEntity } from '../entities/order-entity';

export type ShippingPayload = Partial<OrderEntity> & {
  id_service: number;
  [key: string]: unknown;
};

@Injectable()
export class ProcessShippingInformationUseCase {
  private readonly logger = new Logger(ProcessShippingInformationUseCase.name);

  constructor(
    @InjectRepository(OrderEntity)
    private readonly repo: Repository<OrderEntity>,
  ) {}

  async execute(raw: {
    id_service: number;
    payload: string | ShippingPayload;
  }): Promise<OrderEntity> {
    let parsedPayload: ShippingPayload;

    try {
      parsedPayload =
        typeof raw.payload === 'string'
          ? (JSON.parse(raw.payload) as ShippingPayload)
          : raw.payload;
    } catch {
      throw new BadRequestException('Payload de JSON inválido.');
    }

    if (!parsedPayload.idLegacy) {
      throw new BadRequestException(
        'O campo idLegacy é obrigatório no payload.',
      );
    }

    const existingOrder = await this.repo.findOne({
      where: { idLegacy: parsedPayload.idLegacy },
    });

    const isNew = !existingOrder;
    const serviceOrder =
      existingOrder ?? this.repo.create({ idLegacy: parsedPayload.idLegacy });

    Object.assign(serviceOrder, {
      id_service: raw.id_service,
      edi: parsedPayload.edi ?? null,
      operational: parsedPayload.operational ?? null,
      rules: parsedPayload.rules ?? null,
      previous_cargo_documents: parsedPayload.previous_cargo_documents ?? null,
      delivery_info: parsedPayload.delivery_info ?? null,
      payload: parsedPayload,
    });

    const savedOrder = await this.repo.save(serviceOrder);

    if (isNew) {
      this.logger.debug(
        `ServiceOrder idLegacy=${parsedPayload.idLegacy} criado`,
      );
    } else {
      this.logger.debug(
        `ServiceOrder idLegacy=${parsedPayload.idLegacy} atualizada`,
      );
    }

    return savedOrder;
  }
}
