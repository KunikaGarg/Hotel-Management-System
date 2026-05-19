/**
 * Shared DynamoDB Configuration
 * Used across all microservices
 */

const AWS = require('aws-sdk');

// Configure AWS SDK
const dynamoDBConfig = {
  region: process.env.AWS_REGION || 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'local',
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'local'
};

// Use local DynamoDB if endpoint is specified
if (process.env.DYNAMODB_ENDPOINT) {
  dynamoDBConfig.endpoint = process.env.DYNAMODB_ENDPOINT;
}

AWS.config.update(dynamoDBConfig);

const dynamoDB = new AWS.DynamoDB();
const docClient = new AWS.DynamoDB.DocumentClient();

/**
 * Create a DynamoDB table if it doesn't exist
 */
const createTableIfNotExists = async (params) => {
  try {
    await dynamoDB.describeTable({ TableName: params.TableName }).promise();
    console.log(`Table ${params.TableName} already exists`);
  } catch (error) {
    if (error.code === 'ResourceNotFoundException') {
      try {
        await dynamoDB.createTable(params).promise();
        console.log(`Table ${params.TableName} created successfully`);
        
        // Wait for table to be active
        await dynamoDB.waitFor('tableExists', { TableName: params.TableName }).promise();
        console.log(`Table ${params.TableName} is now active`);
      } catch (createError) {
        console.error(`Error creating table ${params.TableName}:`, createError);
        throw createError;
      }
    } else {
      console.error(`Error checking table ${params.TableName}:`, error);
      throw error;
    }
  }
};

module.exports = {
  dynamoDB,
  docClient,
  createTableIfNotExists
};

// Made with Bob
