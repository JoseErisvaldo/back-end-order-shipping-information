import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface ShippingInformationListenerConfig {
  maxRetries: number;
  retryIntervalInMs: number;
}

@Injectable()
export class ShippingInformationConfig {
  private readonly logger = new Logger(ShippingInformationConfig.name);

  constructor(private readonly configService: ConfigService) {}

  getListenerConfig(): ShippingInformationListenerConfig {
    const maxRetries = Number(
      this.configService.get<number>('SHIPPING_INFORMATION_MAX_RETRIES'),
    );
    const retryIntervalInMs = Number(
      this.configService.get<number>(
        'SHIPPING_INFORMATION_RETRY_INTERVAL_IN_MS',
      ),
    );

    if (
      isNaN(maxRetries) ||
      isNaN(retryIntervalInMs) ||
      !maxRetries ||
      !retryIntervalInMs
    ) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error(
          'ShippingInformationConfig - Listener configuration should be valid numbers.',
        );
      } else {
        this.logger.warn(
          'ShippingInformationConfig - Invalid config, using defaults for development.',
        );
        return {
          maxRetries: maxRetries || 3,
          retryIntervalInMs: retryIntervalInMs || 30_000,
        };
      }
    }

    return { maxRetries, retryIntervalInMs };
  }
}
