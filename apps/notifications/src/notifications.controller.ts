import { Controller, Get, Logger } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { EventPattern, Payload } from '@nestjs/microservices';
import { KAFKA_TOPICS } from '@app/kafka';

@Controller()
export class NotificationsController {
  private readonly logger = new Logger(NotificationsController.name);
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('health')
  healthCheck() {
    return { status: 'ok', service: 'notification service' };
  }

  @EventPattern(KAFKA_TOPICS.TICKET_PURCHASED)
  async handleTicketPurchases(
    @Payload()
    data: {
      ticketId: string;
      ticketCode: string;
      userId: string;
      quantity: number;
      totalPrice: number;
      eventTitle: string;
      email: string;
      tickedCode: string;
    },
  ) {
    this.logger.log(`Received ticket purchase event :${JSON.stringify(data)}`);
    await this.notificationsService.sendTicketPurchasedEmail(data);
  }

  @EventPattern(KAFKA_TOPICS.USER_REGISTERED)
  async sendWelcomeEmail(
    @Payload() data: { userId: string; name: string; email: string },
  ) {
    this.logger.log(`Register eevent :${JSON.stringify(data)}`);
    await this.notificationsService.sendWelcomeEmail(data);
  }
}
