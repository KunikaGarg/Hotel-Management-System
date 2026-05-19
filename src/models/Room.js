const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: [true, 'Please provide a room number'],
    unique: true,
    trim: true
  },
  roomType: {
    type: String,
    required: [true, 'Please specify room type'],
    enum: ['single', 'double', 'suite', 'deluxe', 'presidential']
  },
  floor: {
    type: Number,
    required: true
  },
  price: {
    type: Number,
    required: [true, 'Please provide room price']
  },
  capacity: {
    type: Number,
    required: true,
    default: 2
  },
  amenities: [{
    type: String,
    enum: ['wifi', 'tv', 'ac', 'minibar', 'balcony', 'kitchen', 'jacuzzi', 'safe']
  }],
  status: {
    type: String,
    enum: ['available', 'occupied', 'maintenance', 'reserved'],
    default: 'available'
  },
  description: {
    type: String,
    trim: true
  },
  images: [{
    type: String
  }],
  bedType: {
    type: String,
    enum: ['single', 'double', 'queen', 'king']
  },
  smokingAllowed: {
    type: Boolean,
    default: false
  },
  petFriendly: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
roomSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Room', roomSchema);

// Made with Bob
