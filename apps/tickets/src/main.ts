import { NestFactory } from '@nestjs/core';
import { TicketsModule } from './tickets.module';
import { SERVICE_PORTS } from '@app/common';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(TicketsModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  await app.listen(SERVICE_PORTS.TICKET_SERVICE);
  console.log(
    `Ticket service is running on port ${SERVICE_PORTS.TICKET_SERVICE}`,
  );
}
bootstrap();
