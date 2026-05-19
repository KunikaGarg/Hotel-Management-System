/**
 * API Gateway Service
 * Entry point for all client requests
 * Routes requests to appropriate microservices
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const axios = require('axios');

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

// Service URLs
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
const ROOM_SERVICE_URL = process.env.ROOM_SERVICE_URL || 'http://localhost:3002';
const BOOKING_SERVICE_URL = process.env.BOOKING_SERVICE_URL || 'http://localhost:3003';

// Proxy middleware
const proxyRequest = async (req, res, serviceUrl) => {
  try {
    const config = {
      method: req.method,
      url: `${serviceUrl}${req.path}`,
      headers: {
        ...req.headers,
        host: new URL(serviceUrl).host
      },
      params: req.query
    };

    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
      config.data = req.body;
    }

    const response = await axios(config);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      console.error('Service communication error:', error.message);
      res.status(503).json({
        success: false,
        message: 'Service temporarily unavailable',
        service: serviceUrl
      });
    }
  }
};

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API Gateway is running',
    timestamp: new Date().toISOString(),
    services: {
      auth: AUTH_SERVICE_URL,
      rooms: ROOM_SERVICE_URL,
      bookings: BOOKING_SERVICE_URL
    }
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Hotel Management System API Gateway',
    version: '2.0.0',
    architecture: 'Microservices',
    endpoints: {
      auth: '/api/auth',
      rooms: '/api/rooms',
      bookings: '/api/bookings',
      health: '/api/health'
    }
  });
});

// Route to Auth Service
app.all('/api/auth/*', (req, res) => {
  proxyRequest(req, res, AUTH_SERVICE_URL);
});

// Route to Room Service
app.all('/api/rooms/*', (req, res) => {
  proxyRequest(req, res, ROOM_SERVICE_URL);
});

app.all('/api/rooms', (req, res) => {
  proxyRequest(req, res, ROOM_SERVICE_URL);
});

// Route to Booking Service
app.all('/api/bookings/*', (req, res) => {
  proxyRequest(req, res, BOOKING_SERVICE_URL);
});

app.all('/api/bookings', (req, res) => {
  proxyRequest(req, res, BOOKING_SERVICE_URL);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on port ${PORT}`);
  console.log(`📡 Auth Service: ${AUTH_SERVICE_URL}`);
  console.log(`🏨 Room Service: ${ROOM_SERVICE_URL}`);
  console.log(`📅 Booking Service: ${BOOKING_SERVICE_URL}`);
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
