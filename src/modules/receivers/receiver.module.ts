import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceWorker } from './ReceiverDelivery/workers/ShippingInformation';
import { shippingInformationController } from './ReceiverDelivery/controllers/shipping-information.controller';
import { createShippingInformationDto } from './ReceiverDelivery/dtos/create-shipping-information.dto';
import { ShippingInformationListener } from './ReceiverDelivery/listeners/shipping-information.listener';
import { processShippingInformationUseCase } from './ReceiverDelivery/useCases/process-shipping-information.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([createShippingInformationDto])],
  providers: [
    processShippingInformationUseCase,
    ServiceWorker,
    ShippingInformationListener,
    shippingInformationController,
  ],
  exports: [ServiceWorker],
  controllers: [shippingInformationController],
})
export class ReceiverModule {}
