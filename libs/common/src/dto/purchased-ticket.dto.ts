import { IsInt, IsNotEmpty, IsUUID, Max, Min } from 'class-validator';

export class PurchaseTicketDto {
  @IsUUID('4', { message: 'Event ID must be a valid uuid' })
  @IsNotEmpty({ message: 'Event ID is required' })
  eventId: string;

  @IsInt({ message: 'Quantity must be a number' })
  @Min(1, { message: 'Quantity must be atleast 1' })
  @Max(10, { message: 'Quantity. must be at most 10' })
  quantity: number;
}
