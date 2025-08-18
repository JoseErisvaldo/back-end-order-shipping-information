import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShippingInformationController } from './ReceiverDelivery/controllers/shipping-information.controller';
import { ShippingInformationListener } from './ReceiverDelivery/listeners/shipping-information.listener';
import { ProcessShippingInformationUseCase } from './ReceiverDelivery/useCases/process-shipping-information.use-case';
import { ShippingInformationConfig } from '../config/shipping-information.config';
import { OrderEntity } from './ReceiverDelivery/entities/order-entity';
import { ServiceWorker } from './ReceiverDelivery/workers/shipping-Information-workers';

@Module({
  imports: [TypeOrmModule.forFeature([OrderEntity])],
  providers: [
    ProcessShippingInformationUseCase,
    ServiceWorker,
    ShippingInformationListener,
    ShippingInformationController,
    ShippingInformationConfig,
  ],
  exports: [ServiceWorker],
  controllers: [ShippingInformationController],
})
export class ReceiverModule {}
