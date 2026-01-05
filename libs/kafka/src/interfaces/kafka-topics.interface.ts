export interface IKafkaTopics {
  // Auth events
  USER_REGISTERED: string;
  USER_LOGIN: string;
  PASSWORD_RESET_REQUESTED: string;

  // Event events
  EVENT_CREATED: string;
  EVENT_UPDATED: string;
  EVENT_CANCELLED: string;
  EVENT_PUBLISHED: string;

  // Ticket events
  TICKET_PURCHASED: string;
  TICKET_CANCELLED: string;
  TICKET_CHECKED_IN: string;

  // Payment events
  PAYMENT_COMPLETED: string;
  PAYMENT_FAILED: string;
  PAYMENT_REFUNDED: string;

  // Notification triggers
  SEND_EMAIL: string;
  SEND_PUSH: string;
}
