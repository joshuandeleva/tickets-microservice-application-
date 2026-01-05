import { EventResponse, SERVICE_PORTS, URole } from '@app/common';
import { HttpService } from '@nestjs/axios';
import { HttpException, Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class EventsService {
  private readonly eventServiceUrl = `http://localhost:${SERVICE_PORTS.EVENT_SERVICE}`;
  constructor(private readonly httpService: HttpService) {}

  async createEvent(
    data: object,
    userId: string,
    userRole: URole,
  ): Promise<EventResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post<EventResponse>(
          `${this.eventServiceUrl}/create`,
          data,
          {
            headers: { 'x-user-id': userId, 'x-user-role': userRole },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getAllEvents(): Promise<EventResponse[]> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<EventResponse[]>(this.eventServiceUrl),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getEventById(id: string): Promise<EventResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<EventResponse>(
          `${this.eventServiceUrl}/${id}/event`,
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getAllEventsByOrganizerId(userId: string): Promise<EventResponse[]> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<EventResponse[]>(
          `${this.eventServiceUrl}/my-events`,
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

  async updateEventById(
    id: string,
    data: object,
    userId: string,
    role: URole,
  ): Promise<EventResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.put<EventResponse>(
          `${this.eventServiceUrl}/${id}/event-update`,
          data,
          {
            headers: { 'x-user-id': userId, 'x-user-role': role },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async publishEvent(
    id: string,
    userId: string,
    role: URole,
  ): Promise<EventResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post<EventResponse>(
          `${this.eventServiceUrl}/${id}/event-publish`,
          {},
          {
            headers: { 'x-user-id': userId, 'x-user-role': role },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async cancelEvent(
    id: string,
    userId: string,
    role: URole,
  ): Promise<EventResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post<EventResponse>(
          `${this.eventServiceUrl}/${id}/event-cancel`,
          {},
          {
            headers: { 'x-user-id': userId, 'x-user-role': role },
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
