const { docClient, TABLES } = require('../config/dynamodb');
const { v4: uuidv4 } = require('uuid');

class Booking {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.userId = data.userId;
    this.roomId = data.roomId;
    this.checkInDate = data.checkInDate;
    this.checkOutDate = data.checkOutDate;
    this.originalCheckOutDate = data.originalCheckOutDate || data.checkOutDate;
    this.numberOfGuests = data.numberOfGuests || 1;
    this.totalPrice = data.totalPrice;
    this.originalPrice = data.originalPrice || data.totalPrice;
    this.paidAmount = data.paidAmount || 0;
    this.status = data.status || 'pending';
    this.paymentStatus = data.paymentStatus || 'pending';
    this.paymentMethod = data.paymentMethod;
    this.specialRequests = data.specialRequests;
    this.helpRequest = data.helpRequest || {
      description: '',
      status: 'none',
      assignedTo: null,
      requestedAt: null,
      resolvedAt: null,
      resolvedBy: null,
      managerNotes: ''
    };
    this.guestDetails = data.guestDetails;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  // Validate dates
  validateDates() {
    const checkIn = new Date(this.checkInDate);
    const checkOut = new Date(this.checkOutDate);
    
    if (checkOut <= checkIn) {
      throw new Error('Check-out date must be after check-in date');
    }
  }

  // Calculate total price
  calculateTotalPrice(roomPrice) {
    const checkIn = new Date(this.checkInDate);
    const checkOut = new Date(this.checkOutDate);
    const days = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    return days * roomPrice;
  }

  // Save booking to DynamoDB
  async save() {
    this.validateDates();
    this.updatedAt = new Date().toISOString();
    
    const params = {
      TableName: TABLES.BOOKINGS,
      Item: {
        id: this.id,
        userId: this.userId,
        roomId: this.roomId,
        checkInDate: this.checkInDate,
        checkOutDate: this.checkOutDate,
        originalCheckOutDate: this.originalCheckOutDate,
        numberOfGuests: this.numberOfGuests,
        totalPrice: this.totalPrice,
        originalPrice: this.originalPrice,
        paidAmount: this.paidAmount,
        status: this.status,
        paymentStatus: this.paymentStatus,
        paymentMethod: this.paymentMethod,
        specialRequests: this.specialRequests,
        helpRequest: this.helpRequest,
        guestDetails: this.guestDetails,
        createdAt: this.createdAt,
        updatedAt: this.updatedAt
      }
    };

    await docClient.put(params).promise();
    return this;
  }

  // Find booking by ID
  static async findById(id) {
    const params = {
      TableName: TABLES.BOOKINGS,
      Key: { id }
    };

    const result = await docClient.get(params).promise();
    return result.Item ? new Booking(result.Item) : null;
  }

  // Find bookings by user ID
  static async findByUserId(userId) {
    const params = {
      TableName: TABLES.BOOKINGS,
      IndexName: 'UserIdIndex',
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId
      }
    };

    const result = await docClient.query(params).promise();
    return result.Items.map(item => new Booking(item));
  }

  // Find bookings by room ID
  static async findByRoomId(roomId) {
    const params = {
      TableName: TABLES.BOOKINGS,
      IndexName: 'RoomIdIndex',
      KeyConditionExpression: 'roomId = :roomId',
      ExpressionAttributeValues: {
        ':roomId': roomId
      }
    };

    const result = await docClient.query(params).promise();
    return result.Items.map(item => new Booking(item));
  }

  // Check for overlapping bookings
  static async checkOverlap(roomId, checkInDate, checkOutDate, excludeBookingId = null) {
    const bookings = await this.findByRoomId(roomId);
    
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    
    for (const booking of bookings) {
      // Skip cancelled bookings and the current booking if updating
      if (booking.status === 'cancelled' || booking.id === excludeBookingId) {
        continue;
      }
      
      const bookingCheckIn = new Date(booking.checkInDate);
      const bookingCheckOut = new Date(booking.checkOutDate);
      
      // Check for overlap
      if (
        (checkIn >= bookingCheckIn && checkIn < bookingCheckOut) ||
        (checkOut > bookingCheckIn && checkOut <= bookingCheckOut) ||
        (checkIn <= bookingCheckIn && checkOut >= bookingCheckOut)
      ) {
        return true; // Overlap found
      }
    }
    
    return false; // No overlap
  }

  // Get all bookings with optional filters
  static async findAll(filters = {}) {
    const params = {
      TableName: TABLES.BOOKINGS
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
    return result.Items.map(item => new Booking(item));
  }

  // Update booking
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
      TableName: TABLES.BOOKINGS,
      Key: { id },
      UpdateExpression: `SET ${updateExpression.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW'
    };

    const result = await docClient.update(params).promise();
    return new Booking(result.Attributes);
  }

  // Delete booking
  static async delete(id) {
    const params = {
      TableName: TABLES.BOOKINGS,
      Key: { id }
    };

    await docClient.delete(params).promise();
    return true;
  }

  // Search bookings with pagination
  static async search(filters = {}, limit = 10, lastEvaluatedKey = null) {
    const params = {
      TableName: TABLES.BOOKINGS,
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
      items: result.Items.map(item => new Booking(item)),
      lastEvaluatedKey: result.LastEvaluatedKey
    };
  }
}

module.exports = Booking;

// Made with Bob
