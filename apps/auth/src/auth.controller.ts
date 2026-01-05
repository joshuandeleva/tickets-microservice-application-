import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDTO } from '@app/common';
import { AuthGuard } from '@nestjs/passport';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async registerUser(@Body() dto: RegisterDTO) {
    return await this.authService.register(dto.email, dto.password, dto.name);
  }
  @Post('login')
  async loginUser(@Body() dto: LoginDto) {
    return await this.authService.login(dto.email, dto.password);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('/user/profile')
  async getUserProfile(@Request() req: { user: { userId: string } }) {
    return await this.authService.getProfile(req.user.userId);
  }
}
