import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createShippingInformationDto } from '../dtos/create-shipping-information.dto';

@Injectable()
export class processShippingInformationUseCase {
  private readonly logger = new Logger(processShippingInformationUseCase.name);

  constructor(
    @InjectRepository(createShippingInformationDto)
    private readonly repo: Repository<createShippingInformationDto>,
  ) {}

  async execute(raw: any) {
    const parsedPayload =
      typeof raw.payload === 'string' ? JSON.parse(raw.payload) : raw.payload;

    if (!parsedPayload.idLegacy) {
      throw new Error('idLegacy é obrigatório');
    }

    let serviceOrder = await this.repo.findOne({
      where: { id_legacy: parsedPayload.idLegacy },
    });

    if (serviceOrder) {
      serviceOrder = Object.assign(serviceOrder, {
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
