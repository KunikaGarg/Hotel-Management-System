const AWS = require('aws-sdk');

// Configure AWS SDK for DynamoDB Local
AWS.config.update({
  region: 'us-east-1',
  endpoint: 'http://localhost:8000',
  accessKeyId: 'local',
  secretAccessKey: 'local'
});

const dynamodb = new AWS.DynamoDB.DocumentClient();

// Sample room data
const rooms = [
  {
    roomId: '101',
    roomNumber: '101',
    type: 'Single',
    price: 99.99,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar'],
    capacity: 1,
    available: true,
    description: 'Cozy single room perfect for solo travelers',
    imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400'
  },
  {
    roomId: '102',
    roomNumber: '102',
    type: 'Single',
    price: 99.99,
    amenities: ['WiFi', 'TV', 'Air Conditioning'],
    capacity: 1,
    available: true,
    description: 'Comfortable single room with modern amenities',
    imageUrl: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=400'
  },
  {
    roomId: '201',
    roomNumber: '201',
    type: 'Double',
    price: 149.99,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Coffee Maker'],
    capacity: 2,
    available: true,
    description: 'Spacious double room with queen-size bed',
    imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400'
  },
  {
    roomId: '202',
    roomNumber: '202',
    type: 'Double',
    price: 149.99,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar'],
    capacity: 2,
    available: true,
    description: 'Elegant double room with city view',
    imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400'
  },
  {
    roomId: '301',
    roomNumber: '301',
    type: 'Suite',
    price: 299.99,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Coffee Maker', 'Jacuzzi', 'Balcony'],
    capacity: 4,
    available: true,
    description: 'Luxurious suite with separate living area and premium amenities',
    imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400'
  },
  {
    roomId: '302',
    roomNumber: '302',
    type: 'Suite',
    price: 299.99,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Coffee Maker', 'Jacuzzi'],
    capacity: 4,
    available: true,
    description: 'Premium suite with panoramic views',
    imageUrl: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=400'
  },
  {
    roomId: '401',
    roomNumber: '401',
    type: 'Deluxe',
    price: 199.99,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Coffee Maker', 'Work Desk'],
    capacity: 2,
    available: true,
    description: 'Deluxe room with king-size bed and work area',
    imageUrl: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=400'
  },
  {
    roomId: '402',
    roomNumber: '402',
    type: 'Deluxe',
    price: 199.99,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Coffee Maker'],
    capacity: 2,
    available: true,
    description: 'Stylish deluxe room with modern decor',
    imageUrl: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=400'
  },
  {
    roomId: '501',
    roomNumber: '501',
    type: 'Penthouse',
    price: 499.99,
    amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Coffee Maker', 'Jacuzzi', 'Balcony', 'Kitchen', 'Private Terrace'],
    capacity: 6,
    available: true,
    description: 'Exclusive penthouse with breathtaking views and luxury amenities',
    imageUrl: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=400'
  },
  {
    roomId: '103',
    roomNumber: '103',
    type: 'Single',
    price: 99.99,
    amenities: ['WiFi', 'TV', 'Air Conditioning'],
    capacity: 1,
    available: false,
    description: 'Compact single room (Currently Occupied)',
    imageUrl: 'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=400'
  }
];

async function seedRooms() {
  console.log('Starting to seed rooms into DynamoDB Local...\n');

  for (const room of rooms) {
    try {
      const params = {
        TableName: 'Rooms',
        Item: room
      };

      await dynamodb.put(params).promise();
      console.log(`✓ Added room ${room.roomNumber} (${room.type}) - $${room.price}`);
    } catch (error) {
      console.error(`✗ Error adding room ${room.roomNumber}:`, error.message);
    }
  }

  console.log('\n✓ Room seeding completed!');
  console.log(`Total rooms added: ${rooms.length}`);
  console.log('\nRoom Summary:');
  console.log(`- Single Rooms: ${rooms.filter(r => r.type === 'Single').length}`);
  console.log(`- Double Rooms: ${rooms.filter(r => r.type === 'Double').length}`);
  console.log(`- Deluxe Rooms: ${rooms.filter(r => r.type === 'Deluxe').length}`);
  console.log(`- Suites: ${rooms.filter(r => r.type === 'Suite').length}`);
  console.log(`- Penthouse: ${rooms.filter(r => r.type === 'Penthouse').length}`);
  console.log(`\nAvailable: ${rooms.filter(r => r.available).length}`);
  console.log(`Occupied: ${rooms.filter(r => !r.available).length}`);
}

// Run the seeding function
seedRooms()
  .then(() => {
    console.log('\n✓ All done! You can now view the rooms in your application.');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n✗ Error seeding rooms:', error);
    process.exit(1);
  });

// Made with Bob
