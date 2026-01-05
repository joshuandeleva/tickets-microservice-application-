import { NestFactory } from '@nestjs/core';
import { EventsModule } from './events.module';
import { ValidationPipe } from '@nestjs/common';
import { SERVICE_PORTS } from '@app/common';

async function bootstrap() {
  const app = await NestFactory.create(EventsModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  await app.listen(SERVICE_PORTS.EVENT_SERVICE);
  console.log(
    `Event service is running on port ${SERVICE_PORTS.EVENT_SERVICE}`,
  );
}
bootstrap();
