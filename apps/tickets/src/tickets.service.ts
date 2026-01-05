import { PurchaseTicketDto } from '@app/common';
import {
  DatabaseService,
  EVENT_STATUS,
  events,
  OutboxService,
  tickets,
} from '@app/database';
import { KAFKA_TOPICS } from '@app/kafka';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import { randomBytes } from 'node:crypto';

@Injectable()
export class TicketsService {
  constructor(
    private readonly dbService: DatabaseService,
    private readonly outboxService: OutboxService,
  ) {}

  async purchase(purchaseDto: PurchaseTicketDto, userId: string) {
    const { eventId, quantity } = purchaseDto;

    const [event] = await this.dbService.db
      .select()
      .from(events)
      .where(eq(events.id, eventId))
      .limit(1);

    if (!event) {
      throw new NotFoundException('Event not found');
    }
    if (event.status !== EVENT_STATUS.PUBLISHED) {
      throw new BadRequestException('Event not published');
    }
    const soldTickets = await this.dbService.db
      .select({
        total: sql<number>`COALESCE(SUM(${tickets.quantity}), 0)`,
      })
      .from(tickets)
      .where(
        and(eq(tickets.eventId, eventId), eq(tickets.status, 'CONFIRMED')),
      );

    const currentSold = Number(soldTickets[0]?.total || 0);
    const remaining = event.capacity - currentSold;

    if (quantity > remaining) {
      throw new BadRequestException(`Only ${remaining} tickets are remaining `);
    }

    // totalprice in the ticket

    const totalPrice = event.price * quantity;
    const [ticket] = await this.dbService.db
      .insert(tickets)
      .values({
        eventId: eventId,
        userId,
        quantity: quantity,
        totalPrice,
        ticketCode: this.generateTicketCode(),
        status: 'CONFIRMED',
      })
      .returning();

    await this.outboxService.addEvent({
      topic: KAFKA_TOPICS.TICKET_PURCHASED,
      key: ticket.id,
      payload: {
        eventId: event.id,
        ticketId: ticket.id,
        userId: ticket.userId,
        quantity: ticket.quantity,
        totalPrice: ticket.totalPrice,
        ticketCode: ticket.ticketCode,
        timestamp: new Date().toISOString(),
      },
    });
    return {
      message: `Ticket purchases successfully`,
      ticket: {
        ticketCode: ticket.ticketCode,
        eventId: ticket.eventId,
        id: ticket.id,
        totalPrice: ticket.totalPrice,
        purchasedAt: ticket.purchased_at,
        status: ticket.status,
      },
    };
  }

  async findMyTickets(userId: string) {
    const userTickets = await this.dbService.db
      .select({
        quanity: tickets.quantity,
        id: tickets.id,
        tickedCode: tickets.ticketCode,
        status: tickets.status,
        purchasedAt: tickets.purchased_at,
        checkedInAt: tickets.checkedInAt,
        eventId: tickets.eventId,
        eventTitle: events.title,
        eventDate: events.date,
        eventLocation: events.location,
      })
      .from(tickets)
      .innerJoin(events, eq(tickets.eventId, events.id))
      .where(eq(tickets.userId, userId));

    return userTickets;
  }

  async findTicketById(id: string, userId: string) {
    const [ticket] = await this.dbService.db
      .select({
        quanity: tickets.quantity,
        id: tickets.id,
        tickedCode: tickets.ticketCode,
        status: tickets.status,
        purchasedAt: tickets.purchased_at,
        checkedInAt: tickets.checkedInAt,
        eventId: tickets.eventId,
        eventTitle: events.title,
        userId: tickets.userId,
        eventDate: events.date,
        eventLocation: events.location,
      })
      .from(tickets)
      .innerJoin(events, eq(tickets.eventId, events.id))
      .where(and(eq(tickets.userId, userId), eq(tickets.id, id)));

    if (!ticket) {
      throw new NotFoundException('Ticket Not found');
    }
    if (ticket.userId !== userId) {
      throw new BadRequestException('Ticket does not belong  user');
    }
    return ticket;
  }

  async cancelTicket(id: string, userId: string) {
    const [ticket] = await this.dbService.db
      .select()
      .from(tickets)
      .where(and(eq(tickets.userId, userId), eq(tickets.id, id)))
      .limit(1);
    if (!ticket) {
      throw new NotFoundException('Ticket Not found');
    }
    if (ticket.status === 'CANCELLED') {
      throw new BadRequestException('Ticket already cancelled');
    }
    if (ticket.status === 'CHECKED_IN') {
      throw new BadRequestException('Ticket already checked in');
    }
    const [cancelled] = await this.dbService.db
      .update(tickets)
      .set({
        status: 'CANCELLED',
      })
      .where(and(eq(tickets.userId, userId), eq(tickets.id, id)))
      .returning();
    if (!ticket) {
      throw new BadRequestException('Error updating Ticket');
    }
    await this.outboxService.addEvent({
      topic: KAFKA_TOPICS.TICKET_CANCELLED,
      key: cancelled.id,
      payload: {
        ticketId: cancelled.id,
        eventId: cancelled.eventId,
        userId: cancelled.userId,
        timestamp: new Date().toISOString(),
      },
    });
    return { message: `Ticket cancelled successfully` };
  }

  async checkIn(tickedCode: string, organizerId: string) {
    const [ticket] = await this.dbService.db
      .select({
        id: tickets.id,
        status: tickets.status,
        eventId: tickets.eventId,
        quantity: tickets.quantity,
      })
      .from(tickets)
      .where(and(eq(tickets.ticketCode, tickedCode)))
      .limit(1);
    if (!ticket) {
      throw new NotFoundException('Ticket Not found');
    }
    const [eventOwner] = await this.dbService.db
      .select()
      .from(events)
      .where(eq(events.id, ticket.eventId))
      .limit(1);

    if (eventOwner.organizerId !== organizerId) {
      throw new BadRequestException('Event does not belong to this user');
    }

    if (ticket.status === 'CHECKED_IN') {
      throw new BadRequestException('Event does not belong to this user');
    }
    if (ticket.status === 'CANCELLED') {
      throw new BadRequestException('Ticket already cancelled');
    }
    const [checkedInTicket] = await this.dbService.db
      .update(tickets)
      .set({
        status: 'CHECKED_IN',
      })
      .where(and(eq(tickets.ticketCode, tickedCode)))
      .returning();
    if (!checkedInTicket) {
      throw new BadRequestException('Error checking Ticket');
    }
    await this.outboxService.addEvent({
      topic: KAFKA_TOPICS.TICKET_CHECKED_IN,
      key: checkedInTicket.id,
      payload: {
        ticketId: checkedInTicket.id,
        eventId: checkedInTicket.eventId,
        userId: checkedInTicket.userId,
        timestamp: new Date().toISOString(),
      },
    });
    return { message: `Ticket checkedin successfully` };
  }

  async findEventTicketByOrg(eventId: string, organizerId: string) {
    const [event] = await this.dbService.db
      .select()
      .from(events)
      .where(and(eq(events.organizerId, organizerId), eq(events.id, eventId)));

    if (!event) {
      throw new NotFoundException('Ticket not found');
    }
    return await this.dbService.db
      .select()
      .from(tickets)
      .where(eq(tickets.eventId, eventId));
  }

  private generateTicketCode(): string {
    return randomBytes(6).toString('hex').toUpperCase();
  }
}
