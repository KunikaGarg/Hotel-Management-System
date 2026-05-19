/**
 * User Model for Auth Service
 */

const { docClient } = require('../../../../shared/config/dynamodb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const USERS_TABLE = process.env.USERS_TABLE || 'hotel_users';

class User {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.name = data.name;
    this.email = data.email;
    this.password = data.password;
    this.role = data.role || 'guest';
    this.phone = data.phone;
    this.address = data.address;
    this.isActive = data.isActive !== undefined ? data.isActive : true;
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  // Hash password
  async hashPassword() {
    if (this.password) {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    }
  }

  // Save user to DynamoDB
  async save() {
    await this.hashPassword();
    
    const params = {
      TableName: USERS_TABLE,
      Item: {
        id: this.id,
        name: this.name,
        email: this.email,
        password: this.password,
        role: this.role,
        phone: this.phone,
        address: this.address,
        isActive: this.isActive,
        createdAt: this.createdAt
      }
    };

    await docClient.put(params).promise();
    return this;
  }

  // Find user by ID
  static async findById(id) {
    const params = {
      TableName: USERS_TABLE,
      Key: { id }
    };

    const result = await docClient.get(params).promise();
    return result.Item ? new User(result.Item) : null;
  }

  // Find user by email
  static async findByEmail(email) {
    const params = {
      TableName: USERS_TABLE,
      IndexName: 'EmailIndex',
      KeyConditionExpression: 'email = :email',
      ExpressionAttributeValues: {
        ':email': email
      }
    };

    const result = await docClient.query(params).promise();
    return result.Items.length > 0 ? new User(result.Items[0]) : null;
  }

  // Update user
  static async update(id, updates) {
    const updateExpression = [];
    const expressionAttributeNames = {};
    const expressionAttributeValues = {};

    Object.keys(updates).forEach((key, index) => {
      updateExpression.push(`#attr${index} = :val${index}`);
      expressionAttributeNames[`#attr${index}`] = key;
      expressionAttributeValues[`:val${index}`] = updates[key];
    });

    const params = {
      TableName: USERS_TABLE,
      Key: { id },
      UpdateExpression: `SET ${updateExpression.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW'
    };

    const result = await docClient.update(params).promise();
    return new User(result.Attributes);
  }

  // Delete user
  static async delete(id) {
    const params = {
      TableName: USERS_TABLE,
      Key: { id }
    };

    await docClient.delete(params).promise();
    return true;
  }

  // Get all users
  static async findAll() {
    const params = {
      TableName: USERS_TABLE
    };

    const result = await docClient.scan(params).promise();
    return result.Items.map(item => new User(item));
  }

  // Compare password
  async matchPassword(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
  }

  // Generate JWT token
  getSignedJwtToken() {
    return jwt.sign(
      { 
        id: this.id,
        email: this.email,
        role: this.role
      }, 
      process.env.JWT_SECRET, 
      {
        expiresIn: process.env.JWT_EXPIRE || '7d'
      }
    );
  }

  // Remove password from response
  toJSON() {
    const obj = { ...this };
    delete obj.password;
    return obj;
  }
}

module.exports = User;

// Made with Bob
