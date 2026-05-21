# 🏨 Hotel Management System

A full-stack hotel management application with Angular frontend and Express.js backend, using DynamoDB Local for data storage.

## ✨ Features

- 🔐 **User Authentication** - Login/Register with JWT
- 👥 **Role-Based Access** - Manager, Staff, and Guest roles
- 🏨 **Room Management** - Browse and manage hotel rooms
- 📅 **Booking System** - Make and manage reservations
- 🆘 **Help Request System** - Guests can request help, managers assign to staff
- 📊 **Dashboard** - Role-specific dashboards
- 💰 **Indian Rupee (₹) Pricing** - All prices in INR
- 🖼️ **Beautiful Room Images** - High-quality hotel room photos
- 🔒 **Privacy** - Room numbers hidden from public view

## 🛠️ Tech Stack

### Frontend
- **Angular 8+** - Modern web framework
- **Bootstrap 4** - Responsive UI
- **TypeScript** - Type-safe JavaScript
- **RxJS** - Reactive programming

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **DynamoDB Local** - NoSQL database
- **JWT** - Authentication
- **bcrypt** - Password hashing

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ and npm
- Docker (for DynamoDB Local)

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 2. Start DynamoDB Local

```bash
# Using Docker Compose (Recommended)
docker-compose up dynamodb-local

# Or using Docker directly
docker run -d -p 8000:8000 --name dynamodb-local amazon/dynamodb-local
```

### 3. Seed Sample Data

```bash
# Seed database with sample users, rooms, and bookings
npm run seed-dynamodb
```

This creates:
- 5 users (1 Manager, 1 Staff, 3 Guests)
- 10 rooms with beautiful images
- 3 sample bookings

### 4. Start Backend

Choose one backend option:

```bash
# Option 1: Monolithic (Recommended for beginners)
npm run dev

# Option 2: Modular
npm run dev:backend

# Option 3: Microservices (All services)
npm run dev:all
```

Backend runs on: **http://localhost:5000**

### 5. Start Frontend

```bash
cd client
npm start
```

Frontend runs on: **http://localhost:4200**

### 6. Open Application

Visit **http://localhost:4200** in your browser

## 🔑 Test Credentials

### Manager Account
```
Email: manager@hotel.com
Password: password123
```
**Access:** Full system access, staff management, all rooms

### Staff Account
```
Email: staff@hotel.com
Password: password123
```
**Access:** Room cleaning assignments, task management

### Guest Account
```
Email: guest@hotel.com
Password: password123
```
**Access:** Room browsing, bookings, personal dashboard

## 📁 Project Structure

```
hotel-management-system/
├── 📁 client/              # Angular Frontend
│   ├── src/app/
│   │   ├── components/     # UI components
│   │   ├── services/       # API services
│   │   ├── guards/         # Route guards
│   │   └── pipes/          # Custom pipes
│   └── package.json
│
├── 📁 src/                 # Backend (Monolithic)
│   ├── server.js           # Main server
│   ├── controllers/        # Business logic
│   ├── models/             # Data models
│   ├── routes/             # API routes
│   └── middleware/         # Auth & error handling
│
├── 📁 backend/             # Backend (Modular - Alternative)
│   └── modules/            # Feature modules
│
├── 📁 services/            # Backend (Microservices - Alternative)
│   ├── api-gateway/        # API Gateway (Port 5000)
│   ├── auth-service/       # Auth Service (Port 5001)
│   ├── room-service/       # Room Service (Port 5002)
│   └── booking-service/    # Booking Service (Port 5003)
│
├── 📁 shared/              # Shared utilities
│   ├── config/             # Shared configurations
│   ├── middleware/         # Shared middleware
│   └── utils/              # Shared utilities
│
├── 📁 scripts/             # Utility scripts
│   └── seed-dynamodb-local.js
│
├── 📁 docs/                # Documentation
│   ├── SETUP.md            # Detailed setup guide
│   ├── ARCHITECTURE.md     # Architecture documentation
│   ├── API.md              # API documentation
│   └── TROUBLESHOOTING.md  # Troubleshooting guide
│
└── 📁 config/              # Configuration files
    ├── docker-compose.yml
    └── docker-compose.microservices.yml
```

## 🏗️ Architecture Options

### Option 1: Monolithic (src/) - Recommended for Beginners
Single server handling all functionality.
```bash
npm run dev
```

### Option 2: Modular (backend/)
Organized monolith with feature modules.
```bash
npm run dev:backend
```

### Option 3: Microservices (services/)
Distributed architecture with independent services.
```bash
npm run dev:all
```

## 🔧 Available Scripts

### Root Level
```bash
npm run dev              # Start monolithic backend
npm run dev:backend      # Start modular backend
npm run dev:all          # Start all microservices + frontend
npm run seed-dynamodb    # Seed sample data
npm run dynamodb:local   # Start DynamoDB Local
```

### Frontend (client/)
```bash
npm start                # Start dev server (port 4200)
npm run build            # Build for production
npm test                 # Run tests
```

## 📊 Port Numbers

| Service | Port |
|---------|------|
| Frontend (Angular) | 4200 |
| Backend/API Gateway | 5000 |
| Auth Service | 5001 |
| Room Service | 5002 |
| Booking Service | 5003 |
| DynamoDB Local | 8000 |
| DynamoDB Admin | 8001 |

## 📚 Documentation

For detailed documentation, see the [docs](./docs) directory:

- **[Setup Guide](./docs/SETUP.md)** - Detailed installation and configuration
- **[Architecture](./docs/ARCHITECTURE.md)** - System architecture and design patterns
- **[API Documentation](./docs/API.md)** - Complete API reference
- **[Troubleshooting](./docs/TROUBLESHOOTING.md)** - Common issues and solutions

## 📝 Environment Variables

Create a `.env` file in the root directory:

```env
# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your-secret-key-here
JWT_EXPIRE=30d

# DynamoDB Local
DYNAMODB_ENDPOINT=http://localhost:8000
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=dummy
AWS_SECRET_ACCESS_KEY=dummy
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👨‍💻 Author

**Made with Bob** 🤖

## 🎯 Next Steps

After setup:
1. ✅ Login with test credentials
2. ✅ Explore different user dashboards
3. ✅ Browse available rooms
4. ✅ Make a test booking
5. ✅ Test role-based access control
6. ✅ Try the help request feature

Enjoy managing your hotel! 🏨✨