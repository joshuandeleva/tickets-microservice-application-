import { IServicePorts } from '../interfaces';

export const SERVICES = {
  API_GATEWAY: 'api-gateway',
  AUTH_SERVICE: 'auth-service',
  USERS_SERVICE: 'user-service',
  PAYMENT_SERVICE: 'payment-service',
  NOTIFICATIONS_SERVICE: 'notification-service',
  EVENT_SERVICE: 'event-service',
  TICKET_SERVICE: 'ticket-service',
} as const;

export const SERVICE_PORTS: IServicePorts = {
  API_GATEWAY: 3000,
  AUTH_SERVICE: 3001,
  USERS_SERVICE: 3002,
  EVENT_SERVICE: 3003,
  TICKET_SERVICE: 3004,
  PAYMENT_SERVICE: 3005,
  NOTIFICATIONS_SERVICE: 3006,
} as const;
