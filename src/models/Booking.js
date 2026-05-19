const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true
  },
  checkInDate: {
    type: Date,
    required: [true, 'Please provide check-in date']
  },
  checkOutDate: {
    type: Date,
    required: [true, 'Please provide check-out date']
  },
  numberOfGuests: {
    type: Number,
    required: true,
    default: 1
  },
  totalPrice: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'online']
  },
  specialRequests: {
    type: String,
    trim: true
  },
  helpRequest: {
    description: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: ['none', 'pending', 'assigned', 'resolved'],
      default: 'none'
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    requestedAt: {
      type: Date
    },
    resolvedAt: {
      type: Date
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    managerNotes: {
      type: String,
      trim: true
    }
  },
  guestDetails: {
    name: String,
    email: String,
    phone: String,
    idProof: String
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

// Validate check-out date is after check-in date
bookingSchema.pre('save', function(next) {
  if (this.checkOutDate <= this.checkInDate) {
    next(new Error('Check-out date must be after check-in date'));
  }
  this.updatedAt = Date.now();
  next();
});

// Calculate total price based on number of days
bookingSchema.methods.calculateTotalPrice = function(roomPrice) {
  const days = Math.ceil((this.checkOutDate - this.checkInDate) / (1000 * 60 * 60 * 24));
  return days * roomPrice;
};

module.exports = mongoose.model('Booking', bookingSchema);

// Made with Bob
