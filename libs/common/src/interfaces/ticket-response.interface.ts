export type TicketStatus = 'CONFIRMED' | 'CANCELLED' | 'CHECKED_IN';

export interface TicketInfo {
  ticketCode: string;
  eventId: string;
  id: string;
  totalPrice: number;
  purchasedAt: Date;
  status: TicketStatus;
}

export interface PurchaseTicketResponse {
  message: string;
  ticket: TicketInfo;
}

export interface TicketWithEvent {
  quanity: number;
  id: string;
  tickedCode: string;
  status: TicketStatus;
  purchasedAt: Date;
  checkedInAt: Date | null;
  eventId: string;
  eventTitle: string;
  eventDate: Date;
  eventLocation: string;
}

export interface TicketWithEventAndUser extends TicketWithEvent {
  userId: string;
}

export interface MessageResponse {
  message: string;
}

export interface FullTicket {
  id: string;
  eventId: string;
  userId: string;
  quantity: number;
  totalPrice: number;
  ticketCode: string;
  status: TicketStatus;
  purchased_at: Date;
  checkedInAt: Date | null;
}
