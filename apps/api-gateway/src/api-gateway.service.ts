import { SERVICE_PORTS } from '@app/common';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ApiGatewayService {
  getHello(): string {
    return `API GATEWAY is running on port ${SERVICE_PORTS.API_GATEWAY}`;
  }
}
