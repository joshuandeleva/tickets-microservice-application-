import { DynamicModule, Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { DatabaseModule } from '../database.module';
import { OutboxService } from './outbox.service';
import { OutboxProcessor } from './outbox.processor';
import {
  OUTBOX_KAFKA_SERVICE,
  KAFKA_BROKER,
  KAFKA_CLIENT_ID,
} from './outbox.constants';

@Module({})
export class OutboxModule {
  static register(consumerGroup: string): DynamicModule {
    return {
      module: OutboxModule,
      imports: [
        ScheduleModule.forRoot(),
        DatabaseModule,
        ClientsModule.register([
          {
            name: OUTBOX_KAFKA_SERVICE,
            transport: Transport.KAFKA,
            options: {
              client: {
                clientId: KAFKA_CLIENT_ID,
                brokers: [KAFKA_BROKER],
              },
              consumer: {
                groupId: `${consumerGroup}-outbox`,
              },
            },
          },
        ]),
      ],
      providers: [OutboxService, OutboxProcessor],
      exports: [OutboxService],
    };
  }

  static forService(): DynamicModule {
    return {
      module: OutboxModule,
      imports: [DatabaseModule],
      providers: [OutboxService],
      exports: [OutboxService],
    };
  }
}
