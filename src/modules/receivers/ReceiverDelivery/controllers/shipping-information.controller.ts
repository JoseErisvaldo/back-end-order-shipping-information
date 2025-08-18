import { Controller, Post, Body } from '@nestjs/common';
import { ServiceWorker } from '../workers/shipping-Information-workers';

@Controller('shipment')
export class ShippingInformationController {
  constructor(private readonly worker: ServiceWorker) {}

  @Post('order')
  async processShipmentOrder(@Body() payload: any) {
    await this.worker.process(payload);
    return { message: 'Payload processado com sucesso!' };
  }
}
