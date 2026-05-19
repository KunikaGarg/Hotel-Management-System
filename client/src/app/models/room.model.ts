export interface Room {
  id?: string;
  roomNumber: string;
  roomType: 'single' | 'double' | 'suite' | 'deluxe' | 'presidential';
  floor: number;
  price: number;
  capacity: number;
  amenities: string[];
  status: 'available' | 'occupied' | 'maintenance' | 'reserved';
  description?: string;
  images?: string[];
  bedType: 'single' | 'double' | 'queen' | 'king';
  smokingAllowed: boolean;
  petFriendly: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Made with Bob
