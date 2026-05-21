# 📂 Project Structure

Complete overview of the Hotel Management System project structure.

## Root Directory

```
hotel-management-system/
├── 📁 backend/              # Modular backend (alternative architecture)
├── 📁 client/               # Angular frontend application
├── 📁 config/               # Configuration files
├── 📁 docs/                 # Documentation
├── 📁 scripts/              # Utility scripts
├── 📁 services/             # Microservices (alternative architecture)
├── 📁 shared/               # Shared utilities and middleware
├── 📁 src/                  # Monolithic backend (main architecture)
├── 📁 uploads/              # File uploads directory
├── .env                     # Environment variables (create from .env.example)
├── .env.example             # Environment variables template
├── .gitignore               # Git ignore rules
├── package.json             # Root package configuration
├── package-lock.json        # Dependency lock file
├── README.md                # Main project documentation
├── setup-local.bat          # Windows setup script
├── setup-local.sh           # Unix/Mac setup script
└── test-password.js         # Password testing utility
```

## Detailed Structure

### 📁 backend/ - Modular Backend

Organized monolithic architecture with feature modules.

```
backend/
├── server.js                # Main server file
├── package.json             # Backend dependencies
└── modules/                 # Feature modules
    ├── auth/
    │   └── routes.js        # Authentication routes
    ├── bookings/
    │   └── routes.js        # Booking routes
    └── rooms/
        └── routes.js        # Room routes
```

**Use Case:** Medium-sized teams wanting better organization without microservices complexity.

---

### 📁 client/ - Angular Frontend

Complete Angular application with components, services, and routing.

```
client/
├── angular.json             # Angular CLI configuration
├── package.json             # Frontend dependencies
├── proxy.conf.json          # Development proxy configuration
├── tsconfig.json            # TypeScript configuration
└── src/
    ├── index.html           # Main HTML file
    ├── main.ts              # Application entry point
    ├── polyfills.ts         # Browser polyfills
    ├── styles.css           # Global styles
    ├── app/
    │   ├── app.module.ts            # Root module
    │   ├── app.component.ts         # Root component
    │   ├── app-routing.module.ts    # Routing configuration
    │   ├── components/              # UI Components
    │   │   ├── booking/             # Booking component
    │   │   ├── dashboard/           # Dashboard component
    │   │   ├── footer/              # Footer component
    │   │   ├── home/                # Home component
    │   │   ├── login/               # Login component
    │   │   ├── register/            # Register component
    │   │   ├── reports/             # Reports component
    │   │   └── rooms/               # Rooms component
    │   ├── guards/                  # Route guards
    │   │   └── auth.guard.ts        # Authentication guard
    │   ├── helpers/                 # Helper utilities
    │   │   ├── error.interceptor.ts # HTTP error interceptor
    │   │   └── jwt.interceptor.ts   # JWT token interceptor
    │   ├── models/                  # TypeScript models
    │   │   ├── booking.model.ts     # Booking model
    │   │   ├── room.model.ts        # Room model
    │   │   └── user.model.ts        # User model
    │   ├── pipes/                   # Custom pipes
    │   │   ├── currency-inr.pipe.ts # INR currency formatter
    │   │   └── phone-format.pipe.ts # Phone number formatter
    │   └── services/                # API Services
    │       ├── auth.service.ts      # Authentication service
    │       ├── booking.service.ts   # Booking service
    │       └── room.service.ts      # Room service
    └── environments/
        ├── environment.ts           # Development environment
        └── environment.prod.ts      # Production environment
```

---

### 📁 config/ - Configuration Files

Docker and deployment configurations.

```
config/
├── docker-compose.yml                # Basic Docker setup (DynamoDB)
├── docker-compose.microservices.yml  # Full microservices stack
└── README.md                         # Configuration documentation
```

**Files:**
- `docker-compose.yml` - DynamoDB Local + Admin UI
- `docker-compose.microservices.yml` - All services containerized

---

### 📁 docs/ - Documentation

Complete project documentation.

```
docs/
├── API.md                   # API reference
├── ARCHITECTURE.md          # System architecture
├── PROJECT-STRUCTURE.md     # This file
├── SETUP.md                 # Setup guide
└── TROUBLESHOOTING.md       # Common issues and solutions
```

---

### 📁 scripts/ - Utility Scripts

Database seeding and utility scripts.

```
scripts/
├── add-staff-members.js     # Add staff users
├── cleanup-duplicates.js    # Remove duplicate entries
├── seed-dynamodb-local.js   # Seed sample data
└── view-database.js         # View database contents
```

**Usage:**
```bash
npm run seed-dynamodb        # Seed database
node scripts/view-database.js # View data
```

---

### 📁 services/ - Microservices

Distributed microservices architecture.

```
services/
├── api-gateway/             # API Gateway (Port 5000)
│   ├── package.json
│   ├── .env.example
│   └── src/
│       └── server.js
├── auth-service/            # Authentication Service (Port 5001)
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js
│       ├── controllers/
│       │   └── authController.js
│       ├── models/
│       │   └── User.js
│       └── routes/
│           └── auth.js
├── booking-service/         # Booking Service (Port 5003)
│   └── [similar structure]
└── room-service/            # Room Service (Port 5002)
    └── [similar structure]
```

**Use Case:** Large-scale applications requiring independent scaling and deployment.

---

### 📁 shared/ - Shared Code

Common utilities used across services.

```
shared/
├── config/
│   └── dynamodb.js          # DynamoDB configuration
├── middleware/
│   ├── authMiddleware.js    # JWT authentication
│   └── errorHandler.js      # Error handling
└── utils/
    └── serviceClient.js     # HTTP client for inter-service communication
```

---

### 📁 src/ - Monolithic Backend

Main backend implementation (recommended for beginners).

```
src/
├── server.js                # Main server file
├── config/
│   ├── database.js          # Database configuration
│   └── dynamodb.js          # DynamoDB setup
├── controllers/             # Business logic
│   ├── authController.js
│   ├── authControllerDynamoDB.js
│   ├── bookingController.js
│   ├── bookingControllerDynamoDB.js
│   ├── roomController.js
│   └── roomControllerDynamoDB.js
├── middleware/              # Express middleware
│   ├── auth.js              # Authentication middleware
│   └── error.js             # Error handling middleware
├── models/                  # Data models
│   ├── Booking.js
│   ├── BookingDynamoDB.js
│   ├── Room.js
│   ├── RoomDynamoDB.js
│   ├── User.js
│   └── UserDynamoDB.js
├── routes/                  # API routes
│   ├── auth.js
│   ├── bookings.js
│   └── rooms.js
└── utils/                   # Utilities
    ├── emailService.js
    └── passwordGenerator.js
```

**Use Case:** Simple deployment, easy to understand, good for learning.

---

### 📁 uploads/

Directory for file uploads (room images, documents, etc.).

```
uploads/
└── .gitkeep                 # Keep directory in git
```

---

## Architecture Comparison

### Monolithic (src/)
```
Client → Backend (Port 5000) → DynamoDB
```
- ✅ Simple deployment
- ✅ Easy debugging
- ✅ Good for small teams
- ❌ Harder to scale

### Modular (backend/)
```
Client → Backend (Port 5000) → DynamoDB
         └── Modules (auth, rooms, bookings)
```
- ✅ Better organization
- ✅ Still simple deployment
- ✅ Easier maintenance
- ❌ Still a monolith

### Microservices (services/)
```
Client → API Gateway (5000) → Auth Service (5001)
                            → Room Service (5002)
                            → Booking Service (5003)
                            → DynamoDB
```
- ✅ Independent scaling
- ✅ Technology flexibility
- ✅ Fault isolation
- ❌ Complex deployment
- ❌ Network overhead

---

## Key Files

### Configuration Files

| File | Purpose |
|------|---------|
| `.env` | Environment variables (not in git) |
| `.env.example` | Environment template |
| `package.json` | Root dependencies and scripts |
| `tsconfig.json` | TypeScript configuration |
| `angular.json` | Angular CLI configuration |

### Entry Points

| Architecture | Entry Point |
|--------------|-------------|
| Monolithic | `src/server.js` |
| Modular | `backend/server.js` |
| Microservices | `services/api-gateway/src/server.js` |
| Frontend | `client/src/main.ts` |

### Documentation

| File | Content |
|------|---------|
| `README.md` | Quick start guide |
| `docs/SETUP.md` | Detailed setup instructions |
| `docs/ARCHITECTURE.md` | System design |
| `docs/API.md` | API reference |
| `docs/TROUBLESHOOTING.md` | Common issues |

---

## Development Workflow

### 1. Initial Setup
```bash
npm install                  # Install root dependencies
cd client && npm install     # Install frontend dependencies
```

### 2. Start Services
```bash
# Terminal 1: Database
docker-compose -f config/docker-compose.yml up dynamodb-local

# Terminal 2: Backend
npm run dev

# Terminal 3: Frontend
cd client && npm start
```

### 3. Access Application
- Frontend: http://localhost:4200
- Backend: http://localhost:5000
- DynamoDB Admin: http://localhost:8001

---

## File Naming Conventions

### Backend
- Controllers: `*Controller.js` (e.g., `authController.js`)
- Models: `*.js` (e.g., `User.js`, `UserDynamoDB.js`)
- Routes: `*.js` (e.g., `auth.js`, `bookings.js`)
- Middleware: `*.js` (e.g., `auth.js`, `error.js`)

### Frontend
- Components: `*.component.ts` (e.g., `login.component.ts`)
- Services: `*.service.ts` (e.g., `auth.service.ts`)
- Models: `*.model.ts` (e.g., `user.model.ts`)
- Guards: `*.guard.ts` (e.g., `auth.guard.ts`)
- Pipes: `*.pipe.ts` (e.g., `currency-inr.pipe.ts`)

---

## Port Allocation

| Service | Port | Purpose |
|---------|------|---------|
| Frontend | 4200 | Angular dev server |
| Backend/Gateway | 5000 | Main API |
| Auth Service | 5001 | Authentication |
| Room Service | 5002 | Room management |
| Booking Service | 5003 | Booking management |
| DynamoDB Local | 8000 | Database |
| DynamoDB Admin | 8001 | Database UI |

---

## Next Steps

1. **Read** [SETUP.md](./SETUP.md) for installation
2. **Understand** [ARCHITECTURE.md](./ARCHITECTURE.md) for design
3. **Reference** [API.md](./API.md) for endpoints
4. **Troubleshoot** [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for issues

---

**Made with Bob** 🤖