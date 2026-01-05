export const OUTBOX_KAFKA_SERVICE = 'OUTBOX_KAFKA_SERVICE';
export const KAFKA_BROKER = process.env.KAFKA_BROKER ?? 'localhost:9093';
export const KAFKA_CLIENT_ID = 'eventflowapp-outbox';
