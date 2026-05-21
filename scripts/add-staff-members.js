const AWS = require('aws-sdk');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

// Configure AWS SDK for DynamoDB Local
AWS.config.update({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'local',
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'local'
});

const dynamodb = new AWS.DynamoDB.DocumentClient();
const USERS_TABLE = process.env.USERS_TABLE || 'hotel_users';

// Staff members to add
const staffMembers = [
  {
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@hotel.com',
    phone: '9876543210',
    gender: 'male',
    password: 'staff123'
  },
  {
    name: 'Priya Sharma',
    email: 'priya.sharma@hotel.com',
    phone: '9876543211',
    gender: 'female',
    password: 'staff123'
  },
  {
    name: 'Amit Patel',
    email: 'amit.patel@hotel.com',
    phone: '9876543212',
    gender: 'male',
    password: 'staff123'
  },
  {
    name: 'Sneha Reddy',
    email: 'sneha.reddy@hotel.com',
    phone: '9876543213',
    gender: 'female',
    password: 'staff123'
  },
  {
    name: 'Vikram Singh',
    email: 'vikram.singh@hotel.com',
    phone: '9876543214',
    gender: 'male',
    password: 'staff123'
  },
  {
    name: 'Anjali Verma',
    email: 'anjali.verma@hotel.com',
    phone: '9876543215',
    gender: 'female',
    password: 'staff123'
  },
  {
    name: 'Rahul Gupta',
    email: 'rahul.gupta@hotel.com',
    phone: '9876543216',
    gender: 'male',
    password: 'staff123'
  },
  {
    name: 'Kavita Joshi',
    email: 'kavita.joshi@hotel.com',
    phone: '9876543217',
    gender: 'female',
    password: 'staff123'
  },
  {
    name: 'Suresh Yadav',
    email: 'suresh.yadav@hotel.com',
    phone: '9876543218',
    gender: 'male',
    password: 'staff123'
  },
  {
    name: 'Meera Nair',
    email: 'meera.nair@hotel.com',
    phone: '9876543219',
    gender: 'female',
    password: 'staff123'
  }
];

async function addStaffMembers() {
  console.log('🏨 Adding Staff Members to DynamoDB Local...\n');
  console.log(`Using table: ${USERS_TABLE}\n`);
  
  let added = 0;
  let skipped = 0;
  
  for (const staff of staffMembers) {
    try {
      // Check if user already exists
      const existingUser = await dynamodb.query({
        TableName: USERS_TABLE,
        IndexName: 'EmailIndex',
        KeyConditionExpression: 'email = :email',
        ExpressionAttributeValues: {
          ':email': staff.email
        }
      }).promise();
      
      if (existingUser.Items && existingUser.Items.length > 0) {
        console.log(`⏭️  Skipped: ${staff.name} (${staff.email}) - already exists`);
        skipped++;
        continue;
      }
      
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(staff.password, salt);
      
      // Create staff member
      const newStaff = {
        id: uuidv4(),
        name: staff.name,
        email: staff.email,
        password: hashedPassword,
        role: 'staff',
        phone: staff.phone,
        gender: staff.gender,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      await dynamodb.put({
        TableName: USERS_TABLE,
        Item: newStaff
      }).promise();
      
      console.log(`✅ Added: ${staff.name} (${staff.email})`);
      added++;
      
    } catch (error) {
      console.error(`❌ Error adding ${staff.name}:`, error.message);
    }
  }
  
  console.log(`\n📊 Summary:`);
  console.log(`   - Staff members added: ${added}`);
  console.log(`   - Staff members skipped (already exist): ${skipped}`);
  console.log(`   - Total attempted: ${staffMembers.length}`);
  console.log(`\n✅ Staff addition complete!`);
  console.log(`\n🔑 Login credentials for all staff:`);
  console.log(`   Email: [staff-email]@hotel.com`);
  console.log(`   Password: staff123`);
}

// Run the script
addStaffMembers().catch(console.error);

// Made with Bob
