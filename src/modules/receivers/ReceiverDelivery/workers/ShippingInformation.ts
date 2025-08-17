import { Injectable, Logger } from '@nestjs/common';
import { processShippingInformationUseCase } from '../useCases/process-shipping-information.use-case';

@Injectable()
export class ServiceWorker {
  private readonly logger = new Logger(ServiceWorker.name);

  constructor(private readonly useCase: processShippingInformationUseCase) {}

  async process(payload: any) {
    this.logger.debug('Payload recebido no Worker');
    await this.useCase.execute(payload);
  }
}
