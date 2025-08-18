import { Controller, Post, Body } from '@nestjs/common';
import { ServiceWorker } from '../workers/shipping-Information-workers';

@Controller('simulate')
export class ShippingInformationController {
  constructor(private readonly worker: ServiceWorker) {}

  @Post('service-order')
  async simulate(@Body() payload: any) {
    await this.worker.process(payload);
    return { message: 'Payload processado com sucesso!' };
  }
}
