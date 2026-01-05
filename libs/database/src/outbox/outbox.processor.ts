import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
  Inject,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { Cron, CronExpression } from '@nestjs/schedule';
import { firstValueFrom } from 'rxjs';
import { OutboxService } from './outbox.service';
import { OUTBOX_KAFKA_SERVICE } from './outbox.constants';

@Injectable()
export class OutboxProcessor implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OutboxProcessor.name);
  private isProcessing = false;

  constructor(
    private readonly outboxService: OutboxService,
    @Inject(OUTBOX_KAFKA_SERVICE) private readonly kafkaClient: ClientKafka,
  ) {}

  async onModuleInit() {
    await this.kafkaClient.connect();
    this.logger.log('OutboxProcessor initialized and Kafka connected');
  }

  async onModuleDestroy() {
    await this.kafkaClient.close();
  }

  @Cron(CronExpression.EVERY_5_SECONDS)
  async processOutbox(): Promise<void> {
    if (this.isProcessing) {
      this.logger.debug('Outbox processing already in progress, skipping...');
      return;
    }

    this.isProcessing = true;

    try {
      const events = await this.outboxService.getPendingEvents(50);

      if (events.length === 0) {
        return;
      }

      this.logger.debug(`Processing ${events.length} outbox events`);

      for (const event of events) {
        await this.processEvent(
          event.id,
          event.topic,
          event.payload,
          event.key,
        );
      }
    } catch (error) {
      this.logger.error('Error processing outbox', error);
    } finally {
      this.isProcessing = false;
    }
  }

  private async processEvent(
    id: string,
    topic: string,
    payload: string,
    key?: string | null,
  ): Promise<void> {
    try {
      await this.outboxService.markAsProcessing(id);

      const parsedPayload = JSON.parse(payload) as Record<string, unknown>;

      await firstValueFrom(
        this.kafkaClient.emit(topic, {
          key: key ?? undefined,
          value: parsedPayload,
        }),
      );

      await this.outboxService.markAsCompleted(id);
      this.logger.debug(`Successfully published event ${id} to topic ${topic}`);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to publish event ${id}: ${errorMessage}`);
      await this.outboxService.markAsFailed(id, errorMessage);
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async cleanupOldEvents(): Promise<void> {
    try {
      const deleted = await this.outboxService.cleanupOldEvents(7);
      this.logger.log(`Cleaned up ${deleted} old outbox events`);
    } catch (error) {
      this.logger.error('Error cleaning up old outbox events', error);
    }
  }

  async retryFailedEvents(): Promise<void> {
    const events = await this.outboxService.getPendingEvents(50);
    const failedEvents = events.filter(
      (e) => e.status === 'FAILED' && e.retryCount < e.maxRetries,
    );

    for (const event of failedEvents) {
      await this.outboxService.resetFailedForRetry(event.id);
    }

    this.logger.log(`Reset ${failedEvents.length} failed events for retry`);
  }
}
