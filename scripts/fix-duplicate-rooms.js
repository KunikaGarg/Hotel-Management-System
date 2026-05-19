const AWS = require('aws-sdk');

// Configure AWS SDK for DynamoDB Local
AWS.config.update({
  region: 'us-east-1',
  endpoint: 'http://localhost:8000',
  credentials: new AWS.Credentials({
    accessKeyId: 'local',
    secretAccessKey: 'local'
  }),
  sslEnabled: false,
  convertEmptyValues: true
});

const dynamodb = new AWS.DynamoDB.DocumentClient();
const TABLE_NAME = process.env.ROOMS_TABLE || 'hotel_rooms';

async function findAndFixDuplicateRooms() {
  console.log('🔍 Scanning for duplicate room numbers...\n');

  try {
    // Scan all rooms
    const result = await dynamodb.scan({
      TableName: TABLE_NAME
    }).promise();

    const rooms = result.Items || [];
    console.log(`Found ${rooms.length} total rooms\n`);

    // Group rooms by room number
    const roomsByNumber = {};
    rooms.forEach(room => {
      const roomNum = room.roomNumber;
      if (!roomsByNumber[roomNum]) {
        roomsByNumber[roomNum] = [];
      }
      roomsByNumber[roomNum].push(room);
    });

    // Find duplicates
    const duplicates = Object.entries(roomsByNumber).filter(([num, rooms]) => rooms.length > 1);

    if (duplicates.length === 0) {
      console.log('✅ No duplicate room numbers found!');
      return;
    }

    console.log(`❌ Found ${duplicates.length} duplicate room number(s):\n`);

    // Display duplicates
    duplicates.forEach(([roomNum, dupeRooms]) => {
      console.log(`Room Number: ${roomNum} (${dupeRooms.length} duplicates)`);
      dupeRooms.forEach((room, index) => {
        console.log(`  ${index + 1}. ID: ${room.id}, Type: ${room.roomType}, Status: ${room.status}, Price: ${room.price}`);
      });
      console.log('');
    });

    // Ask user which rooms to keep/delete
    console.log('📝 Suggested fix: Keep the first room and delete duplicates\n');

    for (const [roomNum, dupeRooms] of duplicates) {
      console.log(`\nFixing Room ${roomNum}:`);
      
      // Keep the first room, delete the rest
      const roomToKeep = dupeRooms[0];
      const roomsToDelete = dupeRooms.slice(1);

      console.log(`  ✓ Keeping: ID ${roomToKeep.id}`);

      for (const room of roomsToDelete) {
        console.log(`  ✗ Deleting: ID ${room.id}`);
        
        // Delete the duplicate room
        await dynamodb.delete({
          TableName: TABLE_NAME,
          Key: { id: room.id }
        }).promise();
      }
    }

    console.log('\n✅ Duplicate rooms have been removed!');
    console.log('\n📊 Final room list:');
    
    // Show final list
    const finalResult = await dynamodb.scan({
      TableName: TABLE_NAME
    }).promise();
    
    const finalRooms = (finalResult.Items || []).sort((a, b) => {
      return parseInt(a.roomNumber) - parseInt(b.roomNumber);
    });

    finalRooms.forEach(room => {
      console.log(`  Room ${room.roomNumber}: ${room.roomType}, Status: ${room.status}, Price: $${room.price}`);
    });

    console.log(`\n✅ Total rooms: ${finalRooms.length}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run the script
findAndFixDuplicateRooms();

// Made with Bob
