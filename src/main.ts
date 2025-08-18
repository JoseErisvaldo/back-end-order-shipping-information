import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}

bootstrap().catch((err) => {
  // Adicionado um logger para visibilidade do erro no console.
  const logger = new Logger('Bootstrap');
  logger.error('Erro ao inicializar a aplicação:', err);
  // Garante que o processo termine com um código de erro.
  process.exit(1);
});
