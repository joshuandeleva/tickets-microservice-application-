import { NestFactory } from '@nestjs/core';
import { NotificationsModule } from './notifications.module';
import { SERVICE_PORTS } from '@app/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { KAFKA_BROKER, KAFKA_CLIENT_ID } from '@app/kafka';

async function bootstrap() {
  const app = await NestFactory.create(NotificationsModule);
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: `${KAFKA_CLIENT_ID}-notifications`,
        brokers: [KAFKA_BROKER],
      },
      consumer: {
        groupId: `notification-consumer-group`,
      },
    },
  });

  // kafka will consume this
  await app.startAllMicroservices();
  await app.listen(SERVICE_PORTS.NOTIFICATIONS_SERVICE);
  console.log(
    `Notification service is running at port ${SERVICE_PORTS.NOTIFICATIONS_SERVICE}`,
  );
}
bootstrap();
