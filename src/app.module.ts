import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReceiverModule } from './modules/receivers/receiver.module';
import { OrdersModule } from './orders/orders.module';
import { OrderEntity } from './modules/receivers/ReceiverDelivery/entities/order-entity';
import { createShippingInformationDto } from './modules/receivers/ReceiverDelivery/dtos/create-shipping-information.dto';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      database: process.env.DB_DATABASE,
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      synchronize: true,
      logging: false,
      entities: [createShippingInformationDto, OrderEntity],
      ssl: process.env.DB_SSL === 'true',
      extra:
        process.env.DB_SSL === 'true'
          ? {
              ssl: {
                rejectUnauthorized: false,
              },
            }
          : {},
    }),
    ReceiverModule,
    OrdersModule,
  ],
})
export class AppModule {}
