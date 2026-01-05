import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { TicketService } from './ticket.service';
import { AuthGuard } from '@nestjs/passport';
import { CheckInTicketDto, PurchaseTicketDto } from '@app/common';

@Controller('ticket')
@UseGuards(AuthGuard('jwt'))
export class TicketController {
  constructor(private readonly ticketService: TicketService) {}

  @Post('/purchase')
  async purchaseTicket(
    @Body() dto: PurchaseTicketDto,
    @Request() req: { user: { id: string } },
  ) {
    return await this.ticketService.purchaseTicket(dto, req.user.id);
  }

  @Post('check-in')
  async checkIn(
    @Body() dto: CheckInTicketDto,
    @Request() req: { user: { id: string } },
  ) {
    return await this.ticketService.checkIn(dto, req.user.id);
  }

  @Get('my-tickets')
  async getMyTickets(@Request() req: { user: { id: string } }) {
    return await this.ticketService.getMyTickets(req.user.id);
  }

  @Get('event/:id')
  async getEventTicketbyId(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req: { user: { id: string } },
  ) {
    return await this.ticketService.getTicketByEventId(id, req.user.id);
  }

  @Get(':id')
  async getTicketbyId(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req: { user: { id: string } },
  ) {
    return await this.ticketService.getTicketById(id, req.user.id);
  }

  @Post(':id/cancel')
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req: { user: { id: string } },
  ) {
    return await this.ticketService.cancelTicket(id, req.user.id);
  }
}
