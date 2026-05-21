const AWS = require('aws-sdk');
require('dotenv').config();

// Configure AWS SDK for DynamoDB Local
AWS.config.update({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'local',
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'local'
});

const dynamodb = new AWS.DynamoDB.DocumentClient();

// Table names from environment
const USERS_TABLE = process.env.USERS_TABLE || 'hotel_users';
const ROOMS_TABLE = process.env.ROOMS_TABLE || 'hotel_rooms';
const BOOKINGS_TABLE = process.env.BOOKINGS_TABLE || 'hotel_bookings';

async function viewDatabase() {
  console.log('📊 DynamoDB Local Database Viewer\n');
  console.log('='.repeat(80));
  
  // View Users
  try {
    console.log('\n👥 USERS TABLE');
    console.log('='.repeat(80));
    
    const usersResult = await dynamodb.scan({
      TableName: USERS_TABLE
    }).promise();
    
    const users = usersResult.Items || [];
    console.log(`Total users: ${users.length}\n`);
    
    // Group by role
    const managers = users.filter(u => u.role === 'manager' || u.role === 'admin');
    const staff = users.filter(u => u.role === 'staff');
    const guests = users.filter(u => u.role === 'guest');
    
    console.log(`📋 Breakdown:`);
    console.log(`   - Managers/Admins: ${managers.length}`);
    console.log(`   - Staff: ${staff.length}`);
    console.log(`   - Guests: ${guests.length}\n`);
    
    // Display Managers first
    if (managers.length > 0) {
      console.log('👔 MANAGERS/ADMINS:');
      console.log('-'.repeat(80));
      managers.forEach((user, index) => {
        console.log(`${index + 1}. ${user.name}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Role: ${user.role.toUpperCase()}`);
        console.log(`   Phone: ${user.phone || 'N/A'}`);
        console.log(`   Gender: ${user.gender || 'N/A'}`);
        console.log(`   Created: ${user.createdAt || 'N/A'}`);
        console.log('');
      });
    }
    
    // Display Staff
    if (staff.length > 0) {
      console.log('👷 STAFF MEMBERS:');
      console.log('-'.repeat(80));
      staff.forEach((user, index) => {
        console.log(`${index + 1}. ${user.name}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Role: ${user.role.toUpperCase()}`);
        console.log(`   Phone: ${user.phone || 'N/A'}`);
        console.log(`   Gender: ${user.gender || 'N/A'}`);
        console.log(`   Created: ${user.createdAt || 'N/A'}`);
        console.log('');
      });
    }
    
    // Display Guests (summary only)
    if (guests.length > 0) {
      console.log('🏨 GUESTS (Summary):');
      console.log('-'.repeat(80));
      guests.slice(0, 5).forEach((user, index) => {
        console.log(`${index + 1}. ${user.name} - ${user.email}`);
      });
      if (guests.length > 5) {
        console.log(`   ... and ${guests.length - 5} more guests`);
      }
      console.log('');
    }
    
  } catch (error) {
    console.error('Error viewing users:', error.message);
  }
  
  // View Rooms
  try {
    console.log('\n🏠 ROOMS TABLE');
    console.log('='.repeat(80));
    
    const roomsResult = await dynamodb.scan({
      TableName: ROOMS_TABLE
    }).promise();
    
    const rooms = roomsResult.Items || [];
    console.log(`Total rooms: ${rooms.length}\n`);
    
    // Group by status
    const available = rooms.filter(r => r.status === 'available');
    const occupied = rooms.filter(r => r.status === 'occupied');
    const reserved = rooms.filter(r => r.status === 'reserved');
    const maintenance = rooms.filter(r => r.status === 'maintenance');
    
    console.log(`📋 Breakdown:`);
    console.log(`   - Available: ${available.length}`);
    console.log(`   - Occupied: ${occupied.length}`);
    console.log(`   - Reserved: ${reserved.length}`);
    console.log(`   - Maintenance: ${maintenance.length}\n`);
    
  } catch (error) {
    console.error('Error viewing rooms:', error.message);
  }
  
  // View Bookings
  try {
    console.log('\n📅 BOOKINGS TABLE');
    console.log('='.repeat(80));
    
    const bookingsResult = await dynamodb.scan({
      TableName: BOOKINGS_TABLE
    }).promise();
    
    const bookings = bookingsResult.Items || [];
    console.log(`Total bookings: ${bookings.length}\n`);
    
    // Group by status
    const confirmed = bookings.filter(b => b.status === 'confirmed');
    const checkedIn = bookings.filter(b => b.status === 'checked-in');
    const checkedOut = bookings.filter(b => b.status === 'checked-out');
    const cancelled = bookings.filter(b => b.status === 'cancelled');
    const pending = bookings.filter(b => b.status === 'pending');
    
    console.log(`📋 Breakdown:`);
    console.log(`   - Confirmed: ${confirmed.length}`);
    console.log(`   - Checked-in: ${checkedIn.length}`);
    console.log(`   - Checked-out: ${checkedOut.length}`);
    console.log(`   - Pending: ${pending.length}`);
    console.log(`   - Cancelled: ${cancelled.length}\n`);
    
  } catch (error) {
    console.error('Error viewing bookings:', error.message);
  }
  
  console.log('='.repeat(80));
  console.log('✅ Database view complete!\n');
}

// Run the script
viewDatabase().catch(console.error);

// Made with Bob
