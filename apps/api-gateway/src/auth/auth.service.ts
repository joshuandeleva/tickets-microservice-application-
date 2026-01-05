import { SERVICE_PORTS } from '@app/common';
import { HttpException, Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { LoginResponse, RegisterResponse, UserProfile } from './interfaces';

@Injectable()
export class AuthService {
  private readonly authServiceUrl = `http:localhost:${SERVICE_PORTS.AUTH_SERVICE}`;
  constructor(private readonly httpService: HttpService) {}

  async register(data: {
    email: string;
    password: string;
    name: string;
  }): Promise<RegisterResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post<RegisterResponse>(
          `${this.authServiceUrl}/register`,
          data,
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async login(data: {
    email: string;
    password: string;
  }): Promise<LoginResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post<LoginResponse>(
          `${this.authServiceUrl}/login`,
          data,
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getUserprofile(token: string): Promise<UserProfile> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<UserProfile>(
          `${this.authServiceUrl}/user/profile`,
          {
            headers: {
              Authorization: token,
            },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  private handleError(error: unknown): never {
    if (
      error !== null &&
      typeof error === 'object' &&
      'response' in error &&
      error.response !== null &&
      typeof error.response === 'object' &&
      'data' in error.response &&
      'status' in error.response
    ) {
      const axiosError = error as {
        response: { data: unknown; status: number };
      };
      throw new HttpException(
        axiosError.response.data as string,
        axiosError.response.status,
      );
    }
    throw new HttpException('Something went wrong', 503);
  }
}
