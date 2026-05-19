const { docClient, TABLES } = require('../config/dynamodb');
const { v4: uuidv4 } = require('uuid');

class Room {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.roomNumber = data.roomNumber;
    this.roomType = data.roomType;
    this.floor = data.floor;
    this.price = data.price;
    this.capacity = data.capacity || 2;
    this.amenities = data.amenities || [];
    this.status = data.status || 'available';
    this.description = data.description;
    this.images = data.images || [];
    this.bedType = data.bedType;
    this.smokingAllowed = data.smokingAllowed || false;
    this.petFriendly = data.petFriendly || false;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  // Save room to DynamoDB
  async save() {
    this.updatedAt = new Date().toISOString();
    
    const params = {
      TableName: TABLES.ROOMS,
      Item: {
        id: this.id,
        roomNumber: this.roomNumber,
        roomType: this.roomType,
        floor: this.floor,
        price: this.price,
        capacity: this.capacity,
        amenities: this.amenities,
        status: this.status,
        description: this.description,
        images: this.images,
        bedType: this.bedType,
        smokingAllowed: this.smokingAllowed,
        petFriendly: this.petFriendly,
        createdAt: this.createdAt,
        updatedAt: this.updatedAt
      }
    };

    await docClient.put(params).promise();
    return this;
  }

  // Find room by ID
  static async findById(id) {
    const params = {
      TableName: TABLES.ROOMS,
      Key: { id }
    };

    const result = await docClient.get(params).promise();
    return result.Item ? new Room(result.Item) : null;
  }

  // Find room by room number
  static async findByRoomNumber(roomNumber) {
    const params = {
      TableName: TABLES.ROOMS,
      IndexName: 'RoomNumberIndex',
      KeyConditionExpression: 'roomNumber = :roomNumber',
      ExpressionAttributeValues: {
        ':roomNumber': roomNumber
      }
    };

    const result = await docClient.query(params).promise();
    return result.Items.length > 0 ? new Room(result.Items[0]) : null;
  }

  // Find rooms by status
  static async findByStatus(status) {
    const params = {
      TableName: TABLES.ROOMS,
      IndexName: 'StatusIndex',
      KeyConditionExpression: '#status = :status',
      ExpressionAttributeNames: {
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':status': status
      }
    };

    const result = await docClient.query(params).promise();
    return result.Items.map(item => new Room(item));
  }

  // Get all rooms with optional filters
  static async findAll(filters = {}) {
    const params = {
      TableName: TABLES.ROOMS
    };

    // Add filter expressions if filters are provided
    if (Object.keys(filters).length > 0) {
      const filterExpressions = [];
      const expressionAttributeNames = {};
      const expressionAttributeValues = {};

      Object.keys(filters).forEach((key, index) => {
        filterExpressions.push(`#attr${index} = :val${index}`);
        expressionAttributeNames[`#attr${index}`] = key;
        expressionAttributeValues[`:val${index}`] = filters[key];
      });

      params.FilterExpression = filterExpressions.join(' AND ');
      params.ExpressionAttributeNames = expressionAttributeNames;
      params.ExpressionAttributeValues = expressionAttributeValues;
    }

    const result = await docClient.scan(params).promise();
    return result.Items.map(item => new Room(item));
  }

  // Update room
  static async update(id, updates) {
    updates.updatedAt = new Date().toISOString();
    
    const updateExpression = [];
    const expressionAttributeNames = {};
    const expressionAttributeValues = {};

    Object.keys(updates).forEach((key, index) => {
      updateExpression.push(`#attr${index} = :val${index}`);
      expressionAttributeNames[`#attr${index}`] = key;
      expressionAttributeValues[`:val${index}`] = updates[key];
    });

    const params = {
      TableName: TABLES.ROOMS,
      Key: { id },
      UpdateExpression: `SET ${updateExpression.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW'
    };

    const result = await docClient.update(params).promise();
    return new Room(result.Attributes);
  }

  // Delete room
  static async delete(id) {
    const params = {
      TableName: TABLES.ROOMS,
      Key: { id }
    };

    await docClient.delete(params).promise();
    return true;
  }

  // Search rooms with pagination
  static async search(filters = {}, limit = 10, lastEvaluatedKey = null) {
    const params = {
      TableName: TABLES.ROOMS,
      Limit: limit
    };

    if (lastEvaluatedKey) {
      params.ExclusiveStartKey = lastEvaluatedKey;
    }

    if (Object.keys(filters).length > 0) {
      const filterExpressions = [];
      const expressionAttributeNames = {};
      const expressionAttributeValues = {};

      Object.keys(filters).forEach((key, index) => {
        filterExpressions.push(`#attr${index} = :val${index}`);
        expressionAttributeNames[`#attr${index}`] = key;
        expressionAttributeValues[`:val${index}`] = filters[key];
      });

      params.FilterExpression = filterExpressions.join(' AND ');
      params.ExpressionAttributeNames = expressionAttributeNames;
      params.ExpressionAttributeValues = expressionAttributeValues;
    }

    const result = await docClient.scan(params).promise();
    
    return {
      items: result.Items.map(item => new Room(item)),
      lastEvaluatedKey: result.LastEvaluatedKey
    };
  }
}

module.exports = Room;

// Made with Bob
