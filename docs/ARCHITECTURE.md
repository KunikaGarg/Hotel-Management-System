# 🏗️ Architecture Documentation

Complete system architecture and design patterns for the Hotel Management System.

## System Overview

The Hotel Management System is built with a flexible architecture supporting three deployment patterns:
1. **Monolithic** - Single server application
2. **Modular** - Organized monolith with feature modules
3. **Microservices** - Distributed service architecture

## Architecture Patterns

### 1. Monolithic Architecture (src/)

**Best for:** Small teams, rapid development, learning

```
┌─────────────────────────────────────┐
│         Angular Frontend            │
│         (Port 4200)                 │
└──────────────┬──────────────────────┘
               │ HTTP/REST
               ▼
┌─────────────────────────────────────┐
│      Express.js Backend             │
│         (Port 5000)                 │
│  ┌─────────────────────────────┐   │
│  │  Routes                     │   │
│  │  ├── /api/auth              │   │
│  │  ├── /api/rooms             │   │
│  │  └── /api/bookings          │   │
│  └─────────────────────────────┘   │
│  ┌─────────────────────────────┐   │
│  │  Controllers                │   │
│  │  ├── authController         │   │
│  │  ├── roomController         │   │
│  │  └── bookingController      │   │
│  └─────────────────────────────┘   │
│  ┌─────────────────────────────┐   │
│  │  Models                     │   │
│  │  ├── User                   │   │
│  │  ├── Room                   │   │
│  │  └── Booking                │   │
│  └─────────────────────────────┘   │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│      DynamoDB Local                 │
│         (Port 8000)                 │
└─────────────────────────────────────┘
```

**Pros:**
- Simple deployment
- Easy debugging
- Lower latency (no network calls between services)
- Good for development and small-scale production

**Cons:**
- Harder to scale horizontally
- All components must use same technology stack
- Single point of failure

### 2. Modular Architecture (backend/)

**Best for:** Medium teams, organized codebase

```
┌─────────────────────────────────────┐
│         Angular Frontend            │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│      Express.js Backend             │
│  ┌─────────────────────────────┐   │
│  │  Auth Module                │   │
│  │  └── routes.js              │   │
│  └─────────────────────────────┘   │
│  ┌─────────────────────────────┐   │
│  │  Rooms Module               │   │
│  │  └── routes.js              │   │
│  └─────────────────────────────┘   │
│  ┌─────────────────────────────┐   │
│  │  Bookings Module            │   │
│  │  └── routes.js              │   │
│  └─────────────────────────────┘   │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│      DynamoDB Local                 │
└─────────────────────────────────────┘
```

**Pros:**
- Better code organization
- Easier to maintain
- Clear separation of concerns
- Still simple deployment

**Cons:**
- Still a monolith (scaling limitations)
- Modules can become tightly coupled

### 3. Microservices Architecture (services/)

**Best for:** Large teams, scalability requirements

```
┌─────────────────────────────────────┐
│         Angular Frontend            │
│         (Port 4200)                 │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│         API Gateway                 │
│         (Port 5000)                 │
│  ┌─────────────────────────────┐   │
│  │  Rate Limiting              │   │
│  │  Request Routing            │   │
│  │  Load Balancing             │   │
│  └─────────────────────────────┘   │
└──┬────────────┬────────────┬────────┘
   │            │            │
   ▼            ▼            ▼
┌──────────┐ ┌──────────┐ ┌──────────┐
│  Auth    │ │  Room    │ │ Booking  │
│ Service  │ │ Service  │ │ Service  │
│ (5001)   │ │ (5002)   │ │ (5003)   │
└────┬─────┘ └────┬─────┘ └────┬─────┘
     │            │            │
     └────────────┴────────────┘
                  │
                  ▼
┌─────────────────────────────────────┐
│      DynamoDB Local                 │
│         (Port 8000)                 │
└─────────────────────────────────────┘
```

**Pros:**
- Independent scaling
- Technology flexibility per service
- Fault isolation
- Independent deployment

**Cons:**
- Complex deployment
- Network latency
- Distributed system challenges
- Requires service discovery

## Data Architecture

### Database Schema (DynamoDB)

#### Users Table
```javascript
{
  userId: String (PK),        // UUID
  email: String (GSI),        // Global Secondary Index
  password: String,           // bcrypt hashed
  name: String,
  role: String,               // 'manager', 'staff', 'guest'
  phone: String,
  createdAt: String,
  updatedAt: String
}
```

#### Rooms Table
```javascript
{
  roomId: String (PK),        // UUID
  roomNumber: String,
  type: String,               // 'single', 'double', 'suite', etc.
  price: Number,
  status: String,             // 'available', 'occupied', 'maintenance'
  floor: Number,
  capacity: Number,
  bedType: String,
  amenities: Array<String>,
  imageUrl: String,
  createdAt: String,
  updatedAt: String
}
```

#### Bookings Table
```javascript
{
  bookingId: String (PK),     // UUID
  userId: String (GSI),       // Foreign key to Users
  roomId: String (GSI),       // Foreign key to Rooms
  checkInDate: String,
  checkOutDate: String,
  totalPrice: Number,
  status: String,             // 'pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled'
  guestName: String,
  guestEmail: String,
  guestPhone: String,
  numberOfGuests: Number,
  specialRequests: String,
  helpRequest: {
    description: String,
    status: String,           // 'none', 'pending', 'assigned', 'resolved'
    assignedTo: String,       // userId of staff
    requestedAt: String,
    resolvedAt: String,
    resolvedBy: String,
    managerNotes: String
  },
  createdAt: String,
  updatedAt: String
}
```

### Access Patterns

1. **Get user by email** - GSI on email field
2. **Get bookings by user** - GSI on userId
3. **Get bookings by room** - GSI on roomId
4. **Get available rooms** - Scan with filter on status
5. **Get help requests** - Scan with filter on helpRequest.status

## Security Architecture

### Authentication Flow

```
┌─────────┐                ┌─────────┐
│ Client  │                │ Backend │
└────┬────┘                └────┬────┘
     │                          │
     │  1. POST /api/auth/login │
     │  { email, password }     │
     ├─────────────────────────>│
     │                          │
     │                     2. Validate
     │                     credentials
     │                          │
     │  3. JWT Token            │
     │<─────────────────────────┤
     │                          │
     │  4. Store token          │
     │  (localStorage)          │
     │                          │
     │  5. Subsequent requests  │
     │  Authorization: Bearer   │
     │  <token>                 │
     ├─────────────────────────>│
     │                          │
     │                     6. Verify JWT
     │                          │
     │  7. Response             │
     │<─────────────────────────┤
     │                          │
```

### Authorization Levels

| Role | Permissions |
|------|-------------|
| **Guest** | - View available rooms<br>- Create bookings<br>- View own bookings<br>- Request help |
| **Staff** | - View assigned tasks<br>- View assigned help requests<br>- Mark help requests as resolved<br>- Update room status |
| **Manager** | - All staff permissions<br>- View all bookings<br>- Manage rooms<br>- Manage users<br>- Assign help requests<br>- View reports |

### Security Measures

1. **Password Hashing** - bcrypt with salt rounds
2. **JWT Tokens** - Signed with secret key
3. **CORS** - Configured for frontend origin
4. **Input Validation** - Server-side validation
5. **SQL Injection Prevention** - NoSQL (DynamoDB)
6. **XSS Prevention** - Angular sanitization
7. **CSRF Protection** - Token-based

## Frontend Architecture

### Component Hierarchy

```
AppComponent
├── HeaderComponent
├── RouterOutlet
│   ├── HomeComponent
│   ├── LoginComponent
│   ├── RegisterComponent
│   ├── DashboardComponent (Auth Guard)
│   │   ├── ManagerDashboard
│   │   ├── StaffDashboard
│   │   └── GuestDashboard
│   ├── RoomsComponent
│   └── BookingComponent (Auth Guard)
└── FooterComponent
```

### State Management

- **Services** - Singleton services for state
- **RxJS** - Observables for reactive data flow
- **LocalStorage** - User session persistence

### Routing Guards

```typescript
AuthGuard
├── Check if user is authenticated
├── Check user role
└── Redirect to login if unauthorized
```

## API Design

### RESTful Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `GET /api/auth/users` - Get all users (Manager only)

#### Rooms
- `GET /api/rooms` - Get all rooms
- `GET /api/rooms/:id` - Get room by ID
- `POST /api/rooms` - Create room (Manager only)
- `PUT /api/rooms/:id` - Update room (Manager only)
- `DELETE /api/rooms/:id` - Delete room (Manager only)

#### Bookings
- `GET /api/bookings` - Get bookings (filtered by role)
- `GET /api/bookings/:id` - Get booking by ID
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Cancel booking
- `POST /api/bookings/:id/help` - Request help (Guest)
- `GET /api/bookings/help/requests` - Get help requests (Manager)
- `GET /api/bookings/help/assigned` - Get assigned help (Staff)
- `PUT /api/bookings/:id/help/assign` - Assign help (Manager)
- `PUT /api/bookings/:id/help/resolve` - Resolve help (Staff/Manager)

### Response Format

```javascript
// Success Response
{
  success: true,
  data: { ... },
  message: "Operation successful"
}

// Error Response
{
  success: false,
  error: "Error message",
  statusCode: 400
}
```

## Deployment Architecture

### Development
```
Local Machine
├── Node.js Backend (localhost:5000)
├── Angular Dev Server (localhost:4200)
└── DynamoDB Local (localhost:8000)
```

### Production (Recommended)
```
AWS Cloud
├── EC2/ECS - Backend API
├── S3 + CloudFront - Frontend
├── DynamoDB - Database
├── Route 53 - DNS
└── CloudWatch - Monitoring
```

## Performance Considerations

### Backend Optimization
- Connection pooling for DynamoDB
- Response caching for frequently accessed data
- Pagination for large datasets
- Compression middleware

### Frontend Optimization
- Lazy loading modules
- AOT compilation
- Tree shaking
- Image optimization
- Service worker for PWA

## Monitoring & Logging

### Logging Strategy
```javascript
// Log levels
- ERROR: System errors
- WARN: Warning conditions
- INFO: Informational messages
- DEBUG: Debug information
```

### Metrics to Monitor
- API response times
- Error rates
- Database query performance
- User authentication attempts
- Booking conversion rates

---

**Made with Bob** 🤖