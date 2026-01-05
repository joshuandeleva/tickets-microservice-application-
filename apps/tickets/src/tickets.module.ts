import { Module } from '@nestjs/common';
import { TicketsController } from './tickets.controller';
import { TicketsService } from './tickets.service';
import { ConfigModule } from '@nestjs/config';
import { OutboxModule } from '@app/database';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    OutboxModule.register('ticket-service-group'),
  ],
  controllers: [TicketsController],
  providers: [TicketsService],
})
export class TicketsModule {}
