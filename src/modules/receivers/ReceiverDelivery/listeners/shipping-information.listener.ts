import { Injectable, Logger } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { ShippingInformationConfig } from '../../../config/shipping-information.config';
import { ServiceWorker } from '../workers/shipping-Information-workers';

@Injectable()
export class ShippingInformationListener {
  private readonly logger = new Logger(ShippingInformationListener.name);

  constructor(
    private readonly worker: ServiceWorker,
    private readonly shippingInformationConfig: ShippingInformationConfig,
  ) {}

  @MessagePattern('service.created')
  async handleMessage(data: any) {
    if (!data) return;

    const { maxRetries, retryIntervalInMs } =
      this.shippingInformationConfig.getListenerConfig();
    let attempts = 0;

    while (attempts < maxRetries) {
      try {
        await this.worker.process(data);
        this.logger.log(`✅ Message processed successfully:`, data);
        return;
      } catch (error) {
        attempts++;
        this.logger.error(`❌ Attempt ${attempts} failed for message:`, error);

        if (attempts < maxRetries) {
          await new Promise((resolve) =>
            setTimeout(resolve, retryIntervalInMs),
          );
        }
      }
    }

    // If all attempts fail, send to Dead Letter Queue (simulation)
    this.logger.warn(
      `🚨 Sending message to Dead Letter Queue after ${maxRetries} attempts:`,
      data,
    );

    // await this.deadLetterQueueProvider.send(data);
  }
}
