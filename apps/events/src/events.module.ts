import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { DatabaseModule, OutboxModule } from '@app/database';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    OutboxModule.register('events-service-group'),
    DatabaseModule,
  ],
  controllers: [EventsController],
  providers: [EventsService],
})
export class EventsModule {}
