import { Body, Controller, Get, Param, Post, Headers } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { CheckInTicketDto, PurchaseTicketDto } from '@app/common';

@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post('/purchase')
  async purchaseTicket(
    @Body() purchaseDto: PurchaseTicketDto,
    @Headers('x-user-id') userId: string,
  ) {
    return await this.ticketsService.purchase(purchaseDto, userId);
  }

  @Get(':id')
  async getTicketById(
    @Param('id') id: string,
    @Headers('x-user-id') userId: string,
  ) {
    return await this.ticketsService.findTicketById(id, userId);
  }

  @Get('/my-tickets/all')
  async getMyTickets(@Headers('x-user-id') userId: string) {
    return await this.ticketsService.findMyTickets(userId);
  }
  @Post('checkin')
  async checkInTickets(
    @Body() checkInDto: CheckInTicketDto,
    @Headers('x-user-id') userId: string,
  ) {
    return await this.ticketsService.checkIn(checkInDto.ticketCode, userId);
  }
  @Post(':id/cancel')
  async cancelTicketTicketById(
    @Param('id') id: string,
    @Headers('x-user-id') userId: string,
  ) {
    return await this.ticketsService.cancelTicket(id, userId);
  }
  @Get('/events/:eventId')
  async getTicketByEventId(
    @Param('eventId') id: string,
    @Headers('x-user-id') userId: string,
  ) {
    return await this.ticketsService.findEventTicketByOrg(id, userId);
  }
}
