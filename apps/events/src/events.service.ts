import { CreateEventDto, EStatus, UpdateEventDto, URole } from '@app/common';
import { DatabaseService, events, OutboxService } from '@app/database';
import { KAFKA_TOPICS } from '@app/kafka';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { eq } from 'drizzle-orm';

@Injectable()
export class EventsService {
  constructor(
    private readonly dbService: DatabaseService,
    private readonly outboxService: OutboxService,
  ) {}

  async createEvent(dto: CreateEventDto, organizerId: string) {
    try {
      const [event] = await this.dbService.db
        .insert(events)
        .values({
          organizerId: organizerId,
          title: dto.title,
          price: dto.price,
          capacity: dto.capacity,
          description: dto.description,
          location: dto.location,
          date: new Date(dto.date),
        })
        .returning();

      // Add event to outbox for reliable delivery
      await this.outboxService.addEvent({
        topic: KAFKA_TOPICS.EVENT_CREATED,
        key: event.id,
        payload: {
          eventId: event.id,
          organizerId: event.organizerId,
          title: event.title,
          timestamp: new Date().toISOString(),
        },
      });

      return event;
    } catch (error) {
      console.log(error, 'error hereeee');
      throw new InternalServerErrorException(error);
    }
  }
  async findEventAll() {
    return await this.dbService.db
      .select()
      .from(events)
      .where(eq(events.status, 'PUBLISHED'));
  }

  async findOne(id: string) {
    console.log('entered microsrvcieapp', id);
    const [event] = await this.dbService.db
      .select()
      .from(events)
      .where(eq(events.id, id))
      .limit(1);
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    return event;
  }
  async updateEvent(
    id: string,
    updateEventDto: UpdateEventDto,
    userId: string,
    userRole: URole,
  ) {
    const event = await this.findOne(id);
    if (event.organizerId !== userId && userRole !== URole.ADMIN) {
      throw new ForbiddenException(
        'You are not authorized to update this event',
      );
    }
    const updatedData: Record<string, unknown> = { ...updateEventDto };
    if (updateEventDto.date) {
      updatedData.date = new Date(updateEventDto.date);
    }
    updatedData.updated_at = new Date();
    const [updatedEvent] = await this.dbService.db
      .update(events)
      .set(updatedData)
      .where(eq(events.id, id))
      .returning();

    await this.outboxService.addEvent({
      topic: KAFKA_TOPICS.EVENT_UPDATED,
      key: updatedEvent.id,
      payload: {
        eventId: updatedEvent.id,
        changes: Object.keys(updateEventDto),
        timestamp: new Date().toISOString(),
      },
    });

    return updatedEvent;
  }
  async publishEvent(id: string, userId: string, role: URole) {
    const event = await this.findOne(id);
    if (event.organizerId !== userId && role !== URole.ADMIN) {
      throw new ForbiddenException(
        'You are not authorized to publish this event',
      );
    }
    const [publishedEvent] = await this.dbService.db
      .update(events)
      .set({ status: EStatus.PUBLISHED, updateddAt: new Date() })
      .where(eq(events.id, id))
      .returning();
    if (!publishedEvent) {
      throw new BadRequestException('Error updating event');
    }

    await this.outboxService.addEvent({
      topic: KAFKA_TOPICS.EVENT_PUBLISHED,
      key: publishedEvent.id,
      payload: {
        eventId: publishedEvent.id,
        timestamp: new Date().toISOString(),
      },
    });

    return publishedEvent;
  }

  async cancelEvent(id: string, userId: string, role: URole) {
    const event = await this.findOne(id);
    if (event.organizerId !== userId && role !== URole.ADMIN) {
      throw new ForbiddenException(
        'You are not authorized to cancel this event',
      );
    }
    const [cancelledEvent] = await this.dbService.db
      .update(events)
      .set({ status: EStatus.CANCELLED, updateddAt: new Date() })
      .where(eq(events.id, id))
      .returning();
    if (!cancelledEvent) {
      throw new BadRequestException('Error cancelling event');
    }

    await this.outboxService.addEvent({
      topic: KAFKA_TOPICS.EVENT_CANCELLED,
      key: cancelledEvent.id,
      payload: {
        eventId: cancelledEvent.id,
        timestamp: new Date().toISOString(),
      },
    });

    return cancelledEvent;
  }

  async findMyEvent(organizerId: string) {
    return await this.dbService.db
      .select()
      .from(events)
      .where(eq(events.organizerId, organizerId));
  }
}
