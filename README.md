# 🏨 Hotel Management System

A full-stack hotel management application with Angular frontend and Express.js backend, using DynamoDB Local for data storage.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Seeding Sample Data](#seeding-sample-data)
- [Test Credentials](#test-credentials)
- [Architecture Options](#architecture-options)
- [Troubleshooting](#troubleshooting)

---

## ✨ Features

- 🔐 **User Authentication** - Login/Register with JWT
- 👥 **Role-Based Access** - Manager, Staff, and Guest roles
- 🏨 **Room Management** - Browse and manage hotel rooms
- 📅 **Booking System** - Make and manage reservations
- 📊 **Dashboard** - Role-specific dashboards
- 💰 **Indian Rupee (₹) Pricing** - All prices in INR
- 🖼️ **Beautiful Room Images** - High-quality hotel room photos
- 🔒 **Privacy** - Room numbers hidden from public view

---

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

---

## 📁 Project Structure

```
Hotel Management System/
├── 🎨 client/          → FRONTEND (Angular UI)
│   ├── src/app/
│   │   ├── components/  → UI components
│   │   ├── services/    → API services
│   │   ├── guards/      → Route guards
│   │   └── pipes/       → Custom pipes (currency, etc.)
│   └── package.json
│
├── 🔧 src/             → BACKEND (Monolithic)
│   ├── server.js        → Main server
│   ├── controllers/     → Business logic
│   ├── models/          → Data models
│   ├── routes/          → API routes
│   └── middleware/      → Auth & error handling
│
├── 🔧 backend/         → BACKEND (Modular - Alternative)
│   └── modules/         → Feature modules
│
├── 🔧 services/        → BACKEND (Microservices - Alternative)
│   ├── api-gateway/     → API Gateway (Port 5000)
│   ├── auth-service/    → Auth Service (Port 5001)
│   ├── room-service/    → Room Service (Port 5002)
│   └── booking-service/ → Booking Service (Port 5003)
│
├── 📜 scripts/         → Utility scripts
│   └── seed-dynamodb-local.js → Sample data seeding
│
└── 🐳 docker-compose.yml → Docker configuration
```

### Folder Guide:
- **client/** = Frontend (Angular) - User Interface
- **src/** = Backend (Monolithic) - Single server (Recommended for beginners)
- **backend/** = Backend (Modular) - Organized monolith
- **services/** = Backend (Microservices) - Distributed architecture
- **scripts/** = Database seeding and utilities

---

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

---

## 🌱 Seeding Sample Data

The seed script creates realistic sample data for testing:

```bash
npm run seed-dynamodb
```

### What Gets Created:

#### Users (5)
| Role | Email | Password |
|------|-------|----------|
| Manager | manager@hotel.com | password123 |
| Staff | staff@hotel.com | password123 |
| Guest | guest@hotel.com | password123 |
| Guest | alice@example.com | password123 |
| Guest | charlie@example.com | password123 |

#### Rooms (10)
- 2 Single Rooms (₹8,299/night)
- 3 Double Rooms (₹12,449/night)
- 2 Suites (₹24,899/night)
- 2 Deluxe Rooms (₹16,599/night)
- 1 Penthouse (₹41,499/night)

All rooms include:
- High-quality images
- Amenities list
- Capacity and bed type
- Floor number
- Status (available/occupied/maintenance)

#### Bookings (3)
- 2 current bookings
- 1 future booking

---

## 🔑 Test Credentials

Use these credentials to test different user roles:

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

---

## 🏗️ Architecture Options

### Option 1: Monolithic (src/) - Recommended for Beginners

Single server handling all functionality.

```bash
npm run dev
```

**Pros:** Simple, easy to understand, good for learning  
**Cons:** Harder to scale

### Option 2: Modular (backend/)

Organized monolith with feature modules.

```bash
npm run dev:backend
```

**Pros:** Better organization, still simple  
**Cons:** Still a single server

### Option 3: Microservices (services/)

Distributed architecture with independent services.

```bash
npm run dev:all
```

**Pros:** Scalable, independent deployment  
**Cons:** More complex, requires understanding of distributed systems

---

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

---

## 🐛 Troubleshooting

### DynamoDB Connection Issues

**Problem:** Cannot connect to DynamoDB Local

**Solution:**
```bash
# Check if DynamoDB is running
docker ps

# Start DynamoDB if not running
docker-compose up dynamodb-local

# Check if port 8000 is available
netstat -an | grep 8000
```

### Backend Won't Start

**Problem:** `npm run dev` fails

**Solution:**
```bash
# Make sure dependencies are installed
npm install

# Check if port 5000 is available
netstat -an | grep 5000

# Try alternative backend
npm run dev:backend
```

### Frontend Build Errors

**Problem:** Angular compilation errors

**Solution:**
```bash
cd client
rm -rf node_modules package-lock.json
npm install
npm start
```

### No Data Showing

**Problem:** Rooms or users not appearing

**Solution:**
```bash
# Reseed the database
npm run seed-dynamodb

# Check DynamoDB is running
docker ps | grep dynamodb
```

### Port Already in Use

**Problem:** Port 4200 or 5000 already in use

**Solution:**
```bash
# Find process using the port (Windows)
netstat -ano | findstr :4200

# Kill the process
taskkill /PID <process_id> /F

# Or change port in client/package.json
"start": "ng serve --port 4201"
```

---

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

---

## 🎨 Features in Detail

### Currency Display
All prices are displayed in Indian Rupees (₹) with proper formatting:
- Conversion rate: 1 USD = ₹83
- Format: ₹8,299 (Indian number system)

### Room Privacy
- Room numbers are hidden from public view
- Rooms displayed by type (e.g., "Single Room" instead of "Room 101")
- Floor numbers shown instead of room numbers

### Role-Based Dashboards

**Manager Dashboard:**
- Staff management
- All room overview
- Revenue statistics
- Occupancy tracking

**Staff Dashboard:**
- Assigned room cleaning tasks
- Task status tracking
- Priority management

**Guest Dashboard:**
- Personal bookings
- Available rooms
- Booking history

---

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API routes
- HTTP-only cookies (optional)

---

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

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

## 📄 License

This project is licensed under the ISC License.

---

## 👨‍💻 Author

**Made with Bob** 🤖

---

## 📞 Support

For issues or questions:
1. Check the Troubleshooting section above
2. Review the code comments
3. Check Docker and Node.js logs

---

## 🎯 Next Steps

After setup:
1. ✅ Login with test credentials
2. ✅ Explore different user dashboards
3. ✅ Browse available rooms
4. ✅ Make a test booking
5. ✅ Test role-based access control

Enjoy managing your hotel! 🏨✨