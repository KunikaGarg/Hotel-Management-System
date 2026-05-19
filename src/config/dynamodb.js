const AWS = require('aws-sdk');

// Configure AWS SDK for DynamoDB Local or AWS
const config = {
  region: process.env.AWS_REGION || 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
};

// For local development with DynamoDB Local
if (process.env.DYNAMODB_ENDPOINT) {
  config.endpoint = process.env.DYNAMODB_ENDPOINT;
  config.sslEnabled = false;
  config.convertEmptyValues = true;
  // Disable credential validation for local development
  config.credentials = new AWS.Credentials({
    accessKeyId: 'local',
    secretAccessKey: 'local'
  });
  console.log('Using DynamoDB Local at:', process.env.DYNAMODB_ENDPOINT);
} else {
  console.log('Using AWS DynamoDB in region:', config.region);
}

AWS.config.update(config);

const dynamoDB = new AWS.DynamoDB();
const docClient = new AWS.DynamoDB.DocumentClient();

// Table names
const TABLES = {
  USERS: process.env.USERS_TABLE || 'hotel_users',
  ROOMS: process.env.ROOMS_TABLE || 'hotel_rooms',
  BOOKINGS: process.env.BOOKINGS_TABLE || 'hotel_bookings'
};

// Create tables if they don't exist
const createTables = async () => {
  try {
    // Users Table
    const usersTableParams = {
      TableName: TABLES.USERS,
      KeySchema: [
        { AttributeName: 'id', KeyType: 'HASH' }
      ],
      AttributeDefinitions: [
        { AttributeName: 'id', AttributeType: 'S' },
        { AttributeName: 'email', AttributeType: 'S' }
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'EmailIndex',
          KeySchema: [
            { AttributeName: 'email', KeyType: 'HASH' }
          ],
          Projection: {
            ProjectionType: 'ALL'
          },
          ProvisionedThroughput: {
            ReadCapacityUnits: 5,
            WriteCapacityUnits: 5
          }
        }
      ],
      ProvisionedThroughput: {
        ReadCapacityUnits: 5,
        WriteCapacityUnits: 5
      }
    };

    // Rooms Table
    const roomsTableParams = {
      TableName: TABLES.ROOMS,
      KeySchema: [
        { AttributeName: 'id', KeyType: 'HASH' }
      ],
      AttributeDefinitions: [
        { AttributeName: 'id', AttributeType: 'S' },
        { AttributeName: 'roomNumber', AttributeType: 'S' },
        { AttributeName: 'status', AttributeType: 'S' }
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'RoomNumberIndex',
          KeySchema: [
            { AttributeName: 'roomNumber', KeyType: 'HASH' }
          ],
          Projection: {
            ProjectionType: 'ALL'
          },
          ProvisionedThroughput: {
            ReadCapacityUnits: 5,
            WriteCapacityUnits: 5
          }
        },
        {
          IndexName: 'StatusIndex',
          KeySchema: [
            { AttributeName: 'status', KeyType: 'HASH' }
          ],
          Projection: {
            ProjectionType: 'ALL'
          },
          ProvisionedThroughput: {
            ReadCapacityUnits: 5,
            WriteCapacityUnits: 5
          }
        }
      ],
      ProvisionedThroughput: {
        ReadCapacityUnits: 5,
        WriteCapacityUnits: 5
      }
    };

    // Bookings Table
    const bookingsTableParams = {
      TableName: TABLES.BOOKINGS,
      KeySchema: [
        { AttributeName: 'id', KeyType: 'HASH' }
      ],
      AttributeDefinitions: [
        { AttributeName: 'id', AttributeType: 'S' },
        { AttributeName: 'userId', AttributeType: 'S' },
        { AttributeName: 'roomId', AttributeType: 'S' }
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'UserIdIndex',
          KeySchema: [
            { AttributeName: 'userId', KeyType: 'HASH' }
          ],
          Projection: {
            ProjectionType: 'ALL'
          },
          ProvisionedThroughput: {
            ReadCapacityUnits: 5,
            WriteCapacityUnits: 5
          }
        },
        {
          IndexName: 'RoomIdIndex',
          KeySchema: [
            { AttributeName: 'roomId', KeyType: 'HASH' }
          ],
          Projection: {
            ProjectionType: 'ALL'
          },
          ProvisionedThroughput: {
            ReadCapacityUnits: 5,
            WriteCapacityUnits: 5
          }
        }
      ],
      ProvisionedThroughput: {
        ReadCapacityUnits: 5,
        WriteCapacityUnits: 5
      }
    };

    // Create tables
    const tables = [usersTableParams, roomsTableParams, bookingsTableParams];
    
    for (const tableParams of tables) {
      try {
        await dynamoDB.describeTable({ TableName: tableParams.TableName }).promise();
        console.log(`Table ${tableParams.TableName} already exists`);
      } catch (error) {
        if (error.code === 'ResourceNotFoundException') {
          await dynamoDB.createTable(tableParams).promise();
          console.log(`Table ${tableParams.TableName} created successfully`);
          
          // Wait for table to be active
          await dynamoDB.waitFor('tableExists', { TableName: tableParams.TableName }).promise();
        } else {
          throw error;
        }
      }
    }

    console.log('DynamoDB tables initialized successfully');
  } catch (error) {
    console.error('Error creating DynamoDB tables:', error);
    throw error;
  }
};

module.exports = {
  dynamoDB,
  docClient,
  TABLES,
  createTables
};

// Made with Bob
