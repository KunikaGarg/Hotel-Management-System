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
const BOOKINGS_TABLE = process.env.BOOKINGS_TABLE || 'hotel_bookings';

// Function to find and delete duplicate users by email
async function cleanupDuplicateUsers() {
  console.log('\n=== CLEANING UP DUPLICATE USERS ===\n');
  console.log(`Using table: ${USERS_TABLE}`);
  
  try {
    // Scan all users
    const result = await dynamodb.scan({
      TableName: USERS_TABLE
    }).promise();
    
    const users = result.Items || [];
    console.log(`Total users found: ${users.length}`);
    
    // Group users by email
    const emailMap = new Map();
    users.forEach(user => {
      const email = user.email.toLowerCase();
      if (!emailMap.has(email)) {
        emailMap.set(email, []);
      }
      emailMap.get(email).push(user);
    });
    
    // Find duplicates
    let duplicatesFound = 0;
    let duplicatesDeleted = 0;
    
    for (const [email, userList] of emailMap.entries()) {
      if (userList.length > 1) {
        duplicatesFound++;
        console.log(`\n📧 Found ${userList.length} users with email: ${email}`);
        
        // Sort by createdAt (keep the oldest one)
        userList.sort((a, b) => {
          const dateA = new Date(a.createdAt || 0);
          const dateB = new Date(b.createdAt || 0);
          return dateA - dateB;
        });
        
        // Keep the first one, delete the rest
        const keepUser = userList[0];
        console.log(`  ✅ Keeping user: ${keepUser.id} (created: ${keepUser.createdAt})`);
        
        for (let i = 1; i < userList.length; i++) {
          const deleteUser = userList[i];
          console.log(`  ❌ Deleting duplicate: ${deleteUser.id} (created: ${deleteUser.createdAt})`);
          
          try {
            await dynamodb.delete({
              TableName: USERS_TABLE,
              Key: { id: deleteUser.id }
            }).promise();
            duplicatesDeleted++;
            console.log(`     Deleted successfully`);
          } catch (error) {
            console.error(`     Error deleting: ${error.message}`);
          }
        }
      }
    }
    
    console.log(`\n✅ User cleanup complete!`);
    console.log(`   - Duplicate email groups found: ${duplicatesFound}`);
    console.log(`   - Duplicate users deleted: ${duplicatesDeleted}`);
    
  } catch (error) {
    console.error('Error cleaning up users:', error);
  }
}

// Function to find and delete duplicate bookings by user email and room
async function cleanupDuplicateBookings() {
  console.log('\n=== CLEANING UP DUPLICATE BOOKINGS ===\n');
  console.log(`Using table: ${BOOKINGS_TABLE}`);
  
  try {
    // Scan all bookings
    const result = await dynamodb.scan({
      TableName: BOOKINGS_TABLE
    }).promise();
    
    const bookings = result.Items || [];
    console.log(`Total bookings found: ${bookings.length}`);
    
    // Group bookings by roomId + checkInDate + checkOutDate
    const bookingMap = new Map();
    bookings.forEach(booking => {
      const key = `${booking.roomId}_${booking.checkInDate}_${booking.checkOutDate}`;
      if (!bookingMap.has(key)) {
        bookingMap.set(key, []);
      }
      bookingMap.get(key).push(booking);
    });
    
    // Find duplicates
    let duplicatesFound = 0;
    let duplicatesDeleted = 0;
    
    for (const [key, bookingList] of bookingMap.entries()) {
      if (bookingList.length > 1) {
        duplicatesFound++;
        const [roomId, checkIn, checkOut] = key.split('_');
        console.log(`\n🏠 Found ${bookingList.length} bookings for Room ${roomId} (${checkIn} to ${checkOut})`);
        
        // Sort by createdAt (keep the oldest confirmed/checked-in one)
        bookingList.sort((a, b) => {
          // Prioritize confirmed/checked-in over pending
          const statusPriority = { 'checked-in': 1, 'confirmed': 2, 'pending': 3, 'cancelled': 4, 'checked-out': 5 };
          const priorityA = statusPriority[a.status] || 99;
          const priorityB = statusPriority[b.status] || 99;
          
          if (priorityA !== priorityB) {
            return priorityA - priorityB;
          }
          
          // If same status, keep older one
          const dateA = new Date(a.createdAt || 0);
          const dateB = new Date(b.createdAt || 0);
          return dateA - dateB;
        });
        
        // Keep the first one, delete the rest
        const keepBooking = bookingList[0];
        console.log(`  ✅ Keeping booking: ${keepBooking.id} (status: ${keepBooking.status}, created: ${keepBooking.createdAt})`);
        
        for (let i = 1; i < bookingList.length; i++) {
          const deleteBooking = bookingList[i];
          console.log(`  ❌ Deleting duplicate: ${deleteBooking.id} (status: ${deleteBooking.status}, created: ${deleteBooking.createdAt})`);
          
          try {
            await dynamodb.delete({
              TableName: BOOKINGS_TABLE,
              Key: { id: deleteBooking.id }
            }).promise();
            duplicatesDeleted++;
            console.log(`     Deleted successfully`);
          } catch (error) {
            console.error(`     Error deleting: ${error.message}`);
          }
        }
      }
    }
    
    console.log(`\n✅ Booking cleanup complete!`);
    console.log(`   - Duplicate booking groups found: ${duplicatesFound}`);
    console.log(`   - Duplicate bookings deleted: ${duplicatesDeleted}`);
    
  } catch (error) {
    console.error('Error cleaning up bookings:', error);
  }
}

// Main execution
async function main() {
  console.log('🧹 Starting DynamoDB Duplicate Cleanup...\n');
  console.log('This script will:');
  console.log('1. Find users with duplicate email addresses');
  console.log('2. Keep the oldest user, delete newer duplicates');
  console.log('3. Find bookings with same room + dates');
  console.log('4. Keep the most relevant booking (checked-in > confirmed > pending)');
  console.log('5. Delete duplicate bookings\n');
  
  await cleanupDuplicateUsers();
  await cleanupDuplicateBookings();
  
  console.log('\n✅ All cleanup operations completed!\n');
}

// Run the script
main().catch(console.error);

// Made with Bob
