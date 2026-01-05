import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Request,
  UseGuards,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { AuthGuard } from '@nestjs/passport';
import { CreateEventDto, UpdateEventDto, URole } from '@app/common';

@Controller('events')
export class EventsController {
  constructor(private readonly eventService: EventsService) {}

  @Get()
  async findAll() {
    return await this.eventService.getAllEvents();
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('my-events')
  async getMyEvents(@Request() req: { user: { id: string } }) {
    return await this.eventService.getAllEventsByOrganizerId(req.user.id);
  }

  @Get(':id/event')
  async getEventById(@Param() id: string) {
    return await this.eventService.getAllEventsByOrganizerId(id);
  }

  @Post('/create')
  @UseGuards(AuthGuard('jwt'))
  async createEvent(
    @Body() dto: CreateEventDto,
    @Request() req: { user: { id: string; role: URole } },
  ) {
    return await this.eventService.createEvent(dto, req.user.id, req.user.role);
  }

  @Put(':id/event-update')
  @UseGuards(AuthGuard('jwt'))
  async updateEvent(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEventDto,
    @Request() req: { user: { id: string; role: URole } },
  ) {
    return await this.eventService.updateEventById(
      id,
      dto,
      req.user.id,
      req.user.role,
    );
  }

  @Put(':id/event-publish')
  @UseGuards(AuthGuard('jwt'))
  async publishEvent(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req: { user: { id: string; role: URole } },
  ) {
    return await this.eventService.publishEvent(id, req.user.id, req.user.role);
  }

  @Put(':id/event-cancel')
  @UseGuards(AuthGuard('jwt'))
  async cancelEvent(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req: { user: { id: string; role: URole } },
  ) {
    return await this.eventService.cancelEvent(id, req.user.id, req.user.role);
  }
}
