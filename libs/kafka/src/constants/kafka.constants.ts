import { IKafkaTopics } from '../interfaces';

export const KAFKA_BROKER = process.env.KAFKA_BROKER ?? 'localhost:9093';
export const KAFKA_CLIENT_ID = 'eventflowapp';
export const KAFKA_CONSUMER_GROUP = 'eventflowapp-consumer';

//kafka topics

export const KAFKA_TOPICS: IKafkaTopics = {
  //Auth events
  USER_REGISTERED: 'user-registered',
  USER_LOGIN: 'user-login',
  PASSWORD_RESET_REQUESTED: 'user.password-reset-required',

  // Events events
  EVENT_CREATED: 'event.created',
  EVENT_UPDATED: 'event.updated',
  EVENT_CANCELLED: 'event.cancelled',
  EVENT_PUBLISHED: 'event.published',

  // Tickets events
  TICKET_PURCHASED: 'ticket.purchased',
  TICKET_CANCELLED: 'ticket.cancelled',
  TICKET_CHECKED_IN: 'ticket.checked.in',

  // Payment events
  PAYMENT_COMPLETED: 'payment.completed',
  PAYMENT_FAILED: 'payment.failed',
  PAYMENT_REFUNDED: 'payment.refunded',

  // Notification triggers
  SEND_EMAIL: 'notification.send-email',
  SEND_PUSH: 'notification.send-push',
} as const;

export type kafkaTopics = (typeof KAFKA_TOPICS)[keyof typeof KAFKA_TOPICS];
