require('dotenv').config();
const User = require('../src/models/UserDynamoDB');
const Room = require('../src/models/RoomDynamoDB');
const Booking = require('../src/models/BookingDynamoDB');

// Sample users with different roles
const sampleUsers = [
  {
    name: 'John Manager',
    email: 'manager@hotel.com',
    password: 'password123',
    role: 'manager',
    phone: '+1-555-0101',
    address: '123 Manager St, City, State 12345'
  },
  {
    name: 'Jane Staff',
    email: 'staff@hotel.com',
    password: 'password123',
    role: 'staff',
    phone: '+1-555-0102',
    address: '456 Staff Ave, City, State 12345'
  },
  {
    name: 'Bob Guest',
    email: 'guest@hotel.com',
    password: 'password123',
    role: 'guest',
    phone: '+1-555-0103',
    address: '789 Guest Blvd, City, State 12345'
  },
  {
    name: 'Alice Johnson',
    email: 'alice@example.com',
    password: 'password123',
    role: 'guest',
    phone: '+1-555-0104',
    address: '321 Oak St, City, State 12345'
  },
  {
    name: 'Charlie Brown',
    email: 'charlie@example.com',
    password: 'password123',
    role: 'guest',
    phone: '+1-555-0105',
    address: '654 Pine St, City, State 12345'
  }
];

// Sample rooms with various types
const sampleRooms = [
  {
    roomNumber: '101',
    roomType: 'Single',
    floor: 1,
    price: 99.99,
    capacity: 1,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar'],
    status: 'available',
    description: 'Cozy single room perfect for solo travelers',
    images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&h=600&fit=crop'],
    bedType: 'Single',
    smokingAllowed: false,
    petFriendly: false
  },
  {
    roomNumber: '102',
    roomType: 'Single',
    floor: 1,
    price: 99.99,
    capacity: 1,
    amenities: ['WiFi', 'TV', 'Air Conditioning'],
    status: 'available',
    description: 'Comfortable single room with modern amenities',
    images: ['https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800&h=600&fit=crop'],
    bedType: 'Single',
    smokingAllowed: false,
    petFriendly: false
  },
  {
    roomNumber: '201',
    roomType: 'Double',
    floor: 2,
    price: 149.99,
    capacity: 2,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Coffee Maker'],
    status: 'available',
    description: 'Spacious double room with city view',
    images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&h=600&fit=crop'],
    bedType: 'Queen',
    smokingAllowed: false,
    petFriendly: false
  },
  {
    roomNumber: '202',
    roomType: 'Double',
    floor: 2,
    price: 149.99,
    capacity: 2,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar'],
    status: 'occupied',
    description: 'Elegant double room with premium bedding',
    images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&h=600&fit=crop'],
    bedType: 'Queen',
    smokingAllowed: false,
    petFriendly: true
  },
  {
    roomNumber: '301',
    roomType: 'Suite',
    floor: 3,
    price: 299.99,
    capacity: 4,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Coffee Maker', 'Jacuzzi', 'Balcony'],
    status: 'available',
    description: 'Luxurious suite with separate living area',
    images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=600&fit=crop'],
    bedType: 'King',
    smokingAllowed: false,
    petFriendly: true
  },
  {
    roomNumber: '302',
    roomType: 'Suite',
    floor: 3,
    price: 299.99,
    capacity: 4,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Coffee Maker', 'Jacuzzi'],
    status: 'maintenance',
    description: 'Premium suite with panoramic views',
    images: ['https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800&h=600&fit=crop'],
    bedType: 'King',
    smokingAllowed: false,
    petFriendly: false
  },
  {
    roomNumber: '401',
    roomType: 'Deluxe',
    floor: 4,
    price: 199.99,
    capacity: 3,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Coffee Maker', 'Work Desk'],
    status: 'available',
    description: 'Deluxe room with modern design and amenities',
    images: ['https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&h=600&fit=crop'],
    bedType: 'King',
    smokingAllowed: false,
    petFriendly: false
  },
  {
    roomNumber: '402',
    roomType: 'Deluxe',
    floor: 4,
    price: 199.99,
    capacity: 3,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Coffee Maker'],
    status: 'available',
    description: 'Spacious deluxe room with premium features',
    images: ['https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=800&h=600&fit=crop'],
    bedType: 'King',
    smokingAllowed: false,
    petFriendly: true
  },
  {
    roomNumber: '501',
    roomType: 'Penthouse',
    floor: 5,
    price: 499.99,
    capacity: 6,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Coffee Maker', 'Jacuzzi', 'Balcony', 'Kitchen', 'Dining Area'],
    status: 'available',
    description: 'Exclusive penthouse with breathtaking views',
    images: ['https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&h=600&fit=crop'],
    bedType: 'King',
    smokingAllowed: false,
    petFriendly: true
  },
  {
    roomNumber: '203',
    roomType: 'Double',
    floor: 2,
    price: 149.99,
    capacity: 2,
    amenities: ['WiFi', 'TV', 'Air Conditioning'],
    status: 'occupied',
    description: 'Comfortable double room',
    images: ['https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800&h=600&fit=crop'],
    bedType: 'Queen',
    smokingAllowed: false,
    petFriendly: false
  }
];

// Function to create sample bookings
async function createSampleBookings(users, rooms) {
  const bookings = [];
  
  // Get guest users
  const guests = users.filter(u => u.role === 'guest');
  
  // Get occupied rooms
  const occupiedRooms = rooms.filter(r => r.status === 'occupied');
  
  // Create bookings for occupied rooms
  if (guests.length > 0 && occupiedRooms.length > 0) {
    // Booking 1 - Current booking
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const threeDaysLater = new Date(today);
    threeDaysLater.setDate(threeDaysLater.getDate() + 3);
    
    bookings.push({
      userId: guests[0].id,
      roomId: occupiedRooms[0].id,
      checkInDate: today.toISOString().split('T')[0],
      checkOutDate: threeDaysLater.toISOString().split('T')[0],
      numberOfGuests: 2,
      totalPrice: occupiedRooms[0].price * 3,
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentMethod: 'credit_card',
      specialRequests: 'Late check-in requested',
      guestDetails: {
        name: guests[0].name,
        email: guests[0].email,
        phone: guests[0].phone
      }
    });
    
    // Booking 2 - Another current booking
    if (occupiedRooms.length > 1 && guests.length > 1) {
      bookings.push({
        userId: guests[1].id,
        roomId: occupiedRooms[1].id,
        checkInDate: today.toISOString().split('T')[0],
        checkOutDate: tomorrow.toISOString().split('T')[0],
        numberOfGuests: 1,
        totalPrice: occupiedRooms[1].price,
        status: 'confirmed',
        paymentStatus: 'pending',
        paymentMethod: 'cash',
        specialRequests: 'Extra towels please',
        guestDetails: {
          name: guests[1].name,
          email: guests[1].email,
          phone: guests[1].phone
        }
      });
    }
    
    // Booking 3 - Future booking
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const nextWeekEnd = new Date(nextWeek);
    nextWeekEnd.setDate(nextWeekEnd.getDate() + 2);
    
    const availableRoom = rooms.find(r => r.status === 'available');
    if (availableRoom && guests.length > 2) {
      bookings.push({
        userId: guests[2].id,
        roomId: availableRoom.id,
        checkInDate: nextWeek.toISOString().split('T')[0],
        checkOutDate: nextWeekEnd.toISOString().split('T')[0],
        numberOfGuests: 2,
        totalPrice: availableRoom.price * 2,
        status: 'pending',
        paymentStatus: 'pending',
        paymentMethod: 'credit_card',
        specialRequests: 'High floor preferred',
        guestDetails: {
          name: guests[2].name,
          email: guests[2].email,
          phone: guests[2].phone
        }
      });
    }
  }
  
  return bookings;
}

// Main seeding function
async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...\n');
    
    // Seed Users
    console.log('👥 Creating users...');
    const createdUsers = [];
    for (const userData of sampleUsers) {
      try {
        const user = new User(userData);
        await user.save();
        createdUsers.push(user);
        console.log(`✅ Created user: ${user.name} (${user.email}) - Role: ${user.role}`);
      } catch (error) {
        console.error(`❌ Error creating user ${userData.email}:`, error.message);
      }
    }
    console.log(`\n✅ Created ${createdUsers.length} users\n`);
    
    // Seed Rooms
    console.log('🏨 Creating rooms...');
    const createdRooms = [];
    for (const roomData of sampleRooms) {
      try {
        const room = new Room(roomData);
        await room.save();
        createdRooms.push(room);
        console.log(`✅ Created room: ${room.roomNumber} - ${room.roomType} ($${room.price}) - Status: ${room.status}`);
      } catch (error) {
        console.error(`❌ Error creating room ${roomData.roomNumber}:`, error.message);
      }
    }
    console.log(`\n✅ Created ${createdRooms.length} rooms\n`);
    
    // Seed Bookings
    console.log('📅 Creating bookings...');
    const bookingsData = await createSampleBookings(createdUsers, createdRooms);
    const createdBookings = [];
    for (const bookingData of bookingsData) {
      try {
        const booking = new Booking(bookingData);
        await booking.save();
        createdBookings.push(booking);
        console.log(`✅ Created booking: ${booking.id} - Room: ${bookingData.roomId} - Status: ${booking.status}`);
      } catch (error) {
        console.error(`❌ Error creating booking:`, error.message);
      }
    }
    console.log(`\n✅ Created ${createdBookings.length} bookings\n`);
    
    // Summary
    console.log('📊 Seeding Summary:');
    console.log('==================');
    console.log(`Users: ${createdUsers.length}`);
    console.log(`  - Managers: ${createdUsers.filter(u => u.role === 'manager').length}`);
    console.log(`  - Staff: ${createdUsers.filter(u => u.role === 'staff').length}`);
    console.log(`  - Guests: ${createdUsers.filter(u => u.role === 'guest').length}`);
    console.log(`Rooms: ${createdRooms.length}`);
    console.log(`  - Available: ${createdRooms.filter(r => r.status === 'available').length}`);
    console.log(`  - Occupied: ${createdRooms.filter(r => r.status === 'occupied').length}`);
    console.log(`  - Maintenance: ${createdRooms.filter(r => r.status === 'maintenance').length}`);
    console.log(`Bookings: ${createdBookings.length}`);
    console.log(`  - Confirmed: ${createdBookings.filter(b => b.status === 'confirmed').length}`);
    console.log(`  - Pending: ${createdBookings.filter(b => b.status === 'pending').length}`);
    
    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📝 Test Credentials:');
    console.log('==================');
    console.log('Manager: manager@hotel.com / password123');
    console.log('Staff: staff@hotel.com / password123');
    console.log('Guest: guest@hotel.com / password123');
    console.log('Guest 2: alice@example.com / password123');
    console.log('Guest 3: charlie@example.com / password123');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seeding
seedDatabase()
  .then(() => {
    console.log('\n🎉 All done!');
    process.exit(0);
  })
  .catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });

// Made with Bob
