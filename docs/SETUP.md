# 🚀 Setup Guide

Complete installation and configuration guide for the Hotel Management System.

## Prerequisites

### Required Software
- **Node.js** 14+ and npm
- **Docker** and Docker Compose
- **Git** (for cloning the repository)

### Optional Tools
- **Postman** or similar API testing tool
- **VS Code** or your preferred IDE

## Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd hotel-management-system
```

### 2. Install Dependencies

#### Root Dependencies
```bash
npm install
```

This installs backend dependencies including:
- express
- aws-sdk (for DynamoDB)
- jsonwebtoken
- bcryptjs
- dotenv
- cors
- nodemon (dev dependency)

#### Frontend Dependencies
```bash
cd client
npm install
cd ..
```

This installs Angular and related packages:
- @angular/core, @angular/common, etc.
- rxjs
- bootstrap
- font-awesome

### 3. Environment Configuration

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=30d

# DynamoDB Local Configuration
DYNAMODB_ENDPOINT=http://localhost:8000
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=dummy
AWS_SECRET_ACCESS_KEY=dummy

# Table Names
USERS_TABLE=hotel_users
ROOMS_TABLE=hotel_rooms
BOOKINGS_TABLE=hotel_bookings
```

**Important:** Change `JWT_SECRET` to a strong, random string in production.

### 4. Start DynamoDB Local

#### Option A: Using Docker Compose (Recommended)
```bash
docker-compose up dynamodb-local
```

#### Option B: Using Docker Directly
```bash
docker run -d -p 8000:8000 --name dynamodb-local amazon/dynamodb-local
```

#### Option C: With Admin UI
```bash
docker-compose up dynamodb-local dynamodb-admin
```

Access DynamoDB Admin at: http://localhost:8001

### 5. Seed the Database

```bash
npm run seed-dynamodb
```

This script will:
1. Create DynamoDB tables (Users, Rooms, Bookings)
2. Add 5 sample users (1 Manager, 1 Staff, 3 Guests)
3. Add 10 rooms with images and amenities
4. Add 3 sample bookings

### 6. Start the Backend

Choose one of the following options:

#### Option 1: Monolithic Backend (Recommended for Beginners)
```bash
npm run dev
```
Server runs on: http://localhost:5000

#### Option 2: Modular Backend
```bash
npm run dev:backend
```
Server runs on: http://localhost:5000

#### Option 3: Microservices Architecture
```bash
npm run dev:all
```
Services run on:
- API Gateway: http://localhost:5000
- Auth Service: http://localhost:5001
- Room Service: http://localhost:5002
- Booking Service: http://localhost:5003

### 7. Start the Frontend

Open a new terminal:

```bash
cd client
npm start
```

Frontend runs on: http://localhost:4200

### 8. Access the Application

Open your browser and navigate to: **http://localhost:4200**

## Verification

### Check Backend Health

```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-05-21T10:00:00.000Z"
}
```

### Check DynamoDB Tables

```bash
# List tables
aws dynamodb list-tables --endpoint-url http://localhost:8000

# Scan users table
aws dynamodb scan --table-name hotel_users --endpoint-url http://localhost:8000
```

### Test Login

1. Navigate to http://localhost:4200
2. Click "Login"
3. Use test credentials:
   - Email: `manager@hotel.com`
   - Password: `password123`
4. You should be redirected to the dashboard

## Development Workflow

### Running in Development Mode

1. **Terminal 1** - DynamoDB:
   ```bash
   docker-compose up dynamodb-local
   ```

2. **Terminal 2** - Backend:
   ```bash
   npm run dev
   ```

3. **Terminal 3** - Frontend:
   ```bash
   cd client
   npm start
   ```

### Hot Reload

- **Backend**: Uses nodemon for automatic restart on file changes
- **Frontend**: Angular CLI provides hot module replacement

### Debugging

#### Backend Debugging
Add to VS Code `launch.json`:
```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Backend",
  "skipFiles": ["<node_internals>/**"],
  "program": "${workspaceFolder}/src/server.js",
  "envFile": "${workspaceFolder}/.env"
}
```

#### Frontend Debugging
Use Chrome DevTools or VS Code Debugger for Chrome extension.

## Database Management

### Reset Database

```bash
# Stop DynamoDB
docker-compose down

# Remove volumes
docker volume rm context-studio-lab_dynamodb-data

# Start fresh
docker-compose up dynamodb-local
npm run seed-dynamodb
```

### View Database Contents

```bash
# Using AWS CLI
aws dynamodb scan --table-name hotel_users --endpoint-url http://localhost:8000

# Or use DynamoDB Admin UI
docker-compose up dynamodb-admin
# Visit http://localhost:8001
```

### Backup Database

```bash
# Export table data
aws dynamodb scan --table-name hotel_users --endpoint-url http://localhost:8000 > users-backup.json
```

## Production Deployment

### Environment Variables

Update `.env` for production:
```env
NODE_ENV=production
PORT=5000
JWT_SECRET=<strong-random-secret>
DYNAMODB_ENDPOINT=<aws-dynamodb-endpoint>
AWS_REGION=<your-region>
AWS_ACCESS_KEY_ID=<your-access-key>
AWS_SECRET_ACCESS_KEY=<your-secret-key>
```

### Build Frontend

```bash
cd client
npm run build
```

Outputs to `client/dist/`

### Deploy Backend

```bash
# Install production dependencies only
npm install --production

# Start with PM2
pm2 start src/server.js --name hotel-backend
```

### Docker Deployment

```bash
# Build images
docker-compose -f docker-compose.microservices.yml build

# Start all services
docker-compose -f docker-compose.microservices.yml up -d
```

## Additional Scripts

### Utility Scripts

```bash
# View database contents
npm run view-db

# Add staff members
npm run add-staff

# Cleanup duplicate entries
npm run cleanup-duplicates
```

### Testing

```bash
# Backend tests
npm test

# Frontend tests
cd client
npm test
```

## Next Steps

After successful setup:
1. Read [ARCHITECTURE.md](./ARCHITECTURE.md) to understand the system design
2. Check [API.md](./API.md) for API documentation
3. Review [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for common issues

---

**Made with Bob** 🤖