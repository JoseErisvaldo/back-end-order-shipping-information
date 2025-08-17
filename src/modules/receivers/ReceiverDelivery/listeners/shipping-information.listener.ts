import { Injectable } from '@nestjs/common';
import {
  Ctx,
  MessagePattern,
  Payload,
  RmqContext,
} from '@nestjs/microservices';
import { ServiceWorker } from '../workers/ShippingInformation';

@Injectable()
export class ShippingInformationListener {
  constructor(private readonly worker: ServiceWorker) {}

  @MessagePattern('service.created')
  async handleMessage(@Payload() data: any, @Ctx() context: RmqContext) {
    await this.worker.process(data);
  }
}
