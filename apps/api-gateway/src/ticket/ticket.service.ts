import {
  CheckInTicketDto,
  FullTicket,
  MessageResponse,
  PurchaseTicketDto,
  PurchaseTicketResponse,
  SERVICE_PORTS,
  TicketWithEvent,
  TicketWithEventAndUser,
} from '@app/common';
import { HttpService } from '@nestjs/axios';
import { HttpException, Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class TicketService {
  private readonly ticketServiceUrl = `http://localhost:${SERVICE_PORTS.TICKET_SERVICE}/tickets`;
  constructor(private readonly httpService: HttpService) {}

  async purchaseTicket(
    data: PurchaseTicketDto,
    userId: string,
  ): Promise<PurchaseTicketResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post<PurchaseTicketResponse>(
          `${this.ticketServiceUrl}/purchase`,
          data,
          {
            headers: { 'x-user-id': userId },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getMyTickets(userId: string): Promise<TicketWithEvent[]> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<TicketWithEvent[]>(
          `${this.ticketServiceUrl}/my-tickets/all`,
          {
            headers: { 'x-user-id': userId },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getTicketById(
    id: string,
    userId: string,
  ): Promise<TicketWithEventAndUser> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<TicketWithEventAndUser>(
          `${this.ticketServiceUrl}/${id}`,
          {
            headers: { 'x-user-id': userId },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async checkIn(
    data: CheckInTicketDto,
    userId: string,
  ): Promise<MessageResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post<MessageResponse>(
          `${this.ticketServiceUrl}/checkin`,
          data,
          {
            headers: { 'x-user-id': userId },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async cancelTicket(id: string, userId: string): Promise<MessageResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post<MessageResponse>(
          `${this.ticketServiceUrl}/${id}/cancel`,
          {},
          {
            headers: { 'x-user-id': userId },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getTicketByEventId(id: string, userId: string): Promise<FullTicket[]> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<FullTicket[]>(
          `${this.ticketServiceUrl}/events/${id}`,
          {
            headers: { 'x-user-id': userId },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  private handleError(error: unknown): never {
    const err = error as {
      response?: { data: string | object; status: number };
    };
    if (err.response) {
      throw new HttpException(err.response.data, err.response.status);
    }
    throw new HttpException('Something went wrong', 503);
  }
}
