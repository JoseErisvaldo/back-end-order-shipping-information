import { Controller, Post, Body } from '@nestjs/common';
import { ServiceWorker } from '../workers/ShippingInformation';

@Controller('simulate')
export class shippingInformationController {
  constructor(private readonly worker: ServiceWorker) {}

  @Post('service-order')
  async simulate(@Body() payload: any) {
    await this.worker.process(payload);
    return { message: 'Payload processado com sucesso!' };
  }
}
