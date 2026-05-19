export interface Booking {
  id?: string;
  userId: string;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'refunded';
  paymentMethod?: 'cash' | 'card' | 'online';
  specialRequests?: string;
  guestDetails?: {
    name: string;
    email: string;
    phone: string;
    idProof?: string;
  };
  user?: any;
  room?: any;
  createdAt?: string;
  updatedAt?: string;
}

// Made with Bob
