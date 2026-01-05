import { Injectable, Logger } from '@nestjs/common';
import { eq, and, lt, sql } from 'drizzle-orm';
import { DatabaseService } from '../database.service';
import { outbox, OutboxEvent } from '../schema';

export interface OutboxEventPayload {
  topic: string;
  key?: string;
  payload: Record<string, unknown>;
  maxRetries?: number;
}

@Injectable()
export class OutboxService {
  private readonly logger = new Logger(OutboxService.name);

  constructor(private readonly dbService: DatabaseService) {}

  async addEvent(event: OutboxEventPayload): Promise<OutboxEvent> {
    const [created] = await this.dbService.db
      .insert(outbox)
      .values({
        topic: event.topic,
        key: event.key,
        payload: JSON.stringify(event.payload),
        maxRetries: event.maxRetries ?? 5,
      })
      .returning();

    this.logger.debug(`Outbox event added: ${event.topic}`);
    return created;
  }

  async addEventInTransaction(
    tx: typeof this.dbService.db,
    event: OutboxEventPayload,
  ): Promise<OutboxEvent> {
    const [created] = await tx
      .insert(outbox)
      .values({
        topic: event.topic,
        key: event.key,
        payload: JSON.stringify(event.payload),
        maxRetries: event.maxRetries ?? 5,
      })
      .returning();

    return created;
  }

  async getPendingEvents(limit = 100): Promise<OutboxEvent[]> {
    return this.dbService.db
      .select()
      .from(outbox)
      .where(
        and(
          eq(outbox.status, 'PENDING'),
          lt(outbox.retryCount, outbox.maxRetries),
        ),
      )
      .orderBy(outbox.createdAt)
      .limit(limit);
  }

  async markAsProcessing(id: string): Promise<void> {
    await this.dbService.db
      .update(outbox)
      .set({ status: 'PROCESSING' })
      .where(eq(outbox.id, id));
  }

  async markAsCompleted(id: string): Promise<void> {
    await this.dbService.db
      .update(outbox)
      .set({
        status: 'COMPLETED',
        processedAt: new Date(),
      })
      .where(eq(outbox.id, id));
  }

  async markAsFailed(id: string, errorMessage: string): Promise<void> {
    await this.dbService.db
      .update(outbox)
      .set({
        status: 'FAILED',
        errorMessage,
        retryCount: sql`${outbox.retryCount} + 1`,
      })
      .where(eq(outbox.id, id));
  }

  async resetFailedForRetry(id: string): Promise<void> {
    await this.dbService.db
      .update(outbox)
      .set({
        status: 'PENDING',
        errorMessage: null,
      })
      .where(eq(outbox.id, id));
  }

  async cleanupOldEvents(daysOld = 7): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await this.dbService.db
      .delete(outbox)
      .where(
        and(eq(outbox.status, 'COMPLETED'), lt(outbox.processedAt, cutoffDate)),
      );

    return result.rowCount ?? 0;
  }
}
