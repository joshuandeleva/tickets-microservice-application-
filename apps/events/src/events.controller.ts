import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto, UpdateEventDto, URole } from '@app/common';

@Controller()
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post('/create')
  async createEvent(
    @Body() dto: CreateEventDto,
    @Headers('x-user-id') userId: string,
  ) {
    return await this.eventsService.createEvent(dto, userId);
  }

  @Get()
  async findAllEvents() {
    return await this.eventsService.findEventAll();
  }

  @Get(':id/event')
  async getEventById(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.findOne(id);
  }
  @Get('my-events')
  async getEventByOrganizerId(@Headers('x-user-id') userId: string) {
    return await this.eventsService.findMyEvent(userId);
  }
  @Put(':id/event-update')
  async updateEvent(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEventDto,
    @Headers('x-user-id') userId: string,
    @Headers('x-user-role') role: URole,
  ) {
    return await this.eventsService.updateEvent(id, dto, userId, role);
  }
  @Post(':id/event-cancel')
  async cancelEvent(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string,
    @Headers('x-user-role') role: URole,
  ) {
    return await this.eventsService.cancelEvent(id, userId, role);
  }
  @Post(':id/event-publish')
  async publishEvent(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string,
    @Headers('x-user-role') role: URole,
  ) {
    return await this.eventsService.publishEvent(id, userId, role);
  }
}
