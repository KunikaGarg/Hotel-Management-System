/**
 * Unified Backend Server - Modular Microservices Architecture
 * All services run on a single server but organized as separate modules
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const { createTables } = require('../src/config/dynamodb');
const errorHandler = require('../src/middleware/error');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet());
app.use(compression());

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
});
app.use('/api/', limiter);

// Initialize DynamoDB tables
createTables().catch(err => {
  console.error('Failed to initialize DynamoDB tables:', err);
  process.exit(1);
});

// Import module routes (organized like microservices)
const authRoutes = require('./modules/auth/routes');
const roomRoutes = require('./modules/rooms/routes');
const bookingRoutes = require('./modules/bookings/routes');

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Hotel Management System API is running',
    architecture: 'Modular Microservices',
    timestamp: new Date().toISOString(),
    modules: {
      auth: 'Active',
      rooms: 'Active',
      bookings: 'Active'
    }
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Hotel Management System API',
    version: '2.0.0',
    architecture: 'Modular Microservices',
    endpoints: {
      auth: '/api/auth',
      rooms: '/api/rooms',
      bookings: '/api/bookings',
      health: '/api/health'
    }
  });
});

// Mount module routes
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);

// Static folder
app.use(express.static('public'));

// Error handler middleware (must be last)
app.use(errorHandler);

// Handle 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('🚀 Hotel Management System - Backend Server');
  console.log('='.repeat(60));
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🏗️  Architecture: Modular Microservices`);
  console.log(`🔐 Auth Module: Active`);
  console.log(`🏨 Room Module: Active`);
  console.log(`📅 Booking Module: Active`);
  console.log(`🗄️  Database: DynamoDB ${process.env.DYNAMODB_ENDPOINT ? '(Local)' : '(AWS)'}`);
  console.log('='.repeat(60));
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

module.exports = app;

// Made with Bob
