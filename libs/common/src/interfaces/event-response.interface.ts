export interface EventResponse {
  id: string;
  title: string;
  description: string | null;
  date: Date;
  capacity: number;
  price: number;
  status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED';
  location: string;
  organizerId: string;
  createdAt: Date;
  updateddAt: Date;
}
