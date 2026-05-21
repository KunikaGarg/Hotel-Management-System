# 📡 API Documentation

Complete API reference for the Hotel Management System.

## Base URL

```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

## Authentication

Most endpoints require authentication using JWT tokens.

### Headers

```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

---

## Authentication Endpoints

### Register User

Create a new user account.

**Endpoint:** `POST /api/auth/register`

**Access:** Public

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+91-9876543210",
  "role": "guest"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "userId": "uuid-here",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "guest",
    "token": "jwt-token-here"
  }
}
```

**Errors:**
- `400` - Validation error (missing fields, invalid email)
- `409` - User already exists

---

### Login

Authenticate user and receive JWT token.

**Endpoint:** `POST /api/auth/login`

**Access:** Public

**Request Body:**
```json
{
  "email": "manager@hotel.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "userId": "uuid-here",
    "name": "Hotel Manager",
    "email": "manager@hotel.com",
    "role": "manager",
    "token": "jwt-token-here"
  }
}
```

**Errors:**
- `400` - Missing credentials
- `401` - Invalid credentials

---

### Get Current User

Get authenticated user's information.

**Endpoint:** `GET /api/auth/me`

**Access:** Authenticated users

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "userId": "uuid-here",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "guest",
    "phone": "+91-9876543210"
  }
}
```

**Errors:**
- `401` - Not authenticated

---

### Get All Users

Get list of all users (managers only).

**Endpoint:** `GET /api/auth/users`

**Access:** Manager/Admin only

**Query Parameters:**
- `role` (optional) - Filter by role: `manager`, `staff`, `guest`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "userId": "uuid-1",
      "name": "Hotel Manager",
      "email": "manager@hotel.com",
      "role": "manager",
      "phone": "+91-9876543210"
    },
    {
      "userId": "uuid-2",
      "name": "Staff Member",
      "email": "staff@hotel.com",
      "role": "staff",
      "phone": "+91-9876543211"
    }
  ]
}
```

**Errors:**
- `401` - Not authenticated
- `403` - Insufficient permissions

---

## Room Endpoints

### Get All Rooms

Get list of all rooms.

**Endpoint:** `GET /api/rooms`

**Access:** Public

**Query Parameters:**
- `status` (optional) - Filter by status: `available`, `occupied`, `maintenance`
- `type` (optional) - Filter by type: `single`, `double`, `suite`, `deluxe`, `penthouse`
- `minPrice` (optional) - Minimum price
- `maxPrice` (optional) - Maximum price

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "roomId": "uuid-here",
      "roomNumber": "101",
      "type": "single",
      "price": 8299,
      "status": "available",
      "floor": 1,
      "capacity": 1,
      "bedType": "Single",
      "amenities": ["WiFi", "TV", "AC"],
      "imageUrl": "https://example.com/room.jpg"
    }
  ]
}
```

---

### Get Room by ID

Get details of a specific room.

**Endpoint:** `GET /api/rooms/:id`

**Access:** Public

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "roomId": "uuid-here",
    "roomNumber": "101",
    "type": "single",
    "price": 8299,
    "status": "available",
    "floor": 1,
    "capacity": 1,
    "bedType": "Single",
    "amenities": ["WiFi", "TV", "AC", "Mini Bar"],
    "imageUrl": "https://example.com/room.jpg",
    "description": "Cozy single room with modern amenities"
  }
}
```

**Errors:**
- `404` - Room not found

---

### Create Room

Create a new room (managers only).

**Endpoint:** `POST /api/rooms`

**Access:** Manager/Admin only

**Request Body:**
```json
{
  "roomNumber": "201",
  "type": "double",
  "price": 12449,
  "floor": 2,
  "capacity": 2,
  "bedType": "Queen",
  "amenities": ["WiFi", "TV", "AC", "Mini Bar"],
  "imageUrl": "https://example.com/room.jpg",
  "status": "available"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "roomId": "uuid-here",
    "roomNumber": "201",
    "type": "double",
    "price": 12449,
    "status": "available"
  }
}
```

**Errors:**
- `400` - Validation error
- `401` - Not authenticated
- `403` - Insufficient permissions
- `409` - Room number already exists

---

### Update Room

Update room details (managers only).

**Endpoint:** `PUT /api/rooms/:id`

**Access:** Manager/Admin only

**Request Body:**
```json
{
  "price": 13000,
  "status": "maintenance",
  "amenities": ["WiFi", "TV", "AC", "Mini Bar", "Balcony"]
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "roomId": "uuid-here",
    "price": 13000,
    "status": "maintenance"
  }
}
```

**Errors:**
- `400` - Validation error
- `401` - Not authenticated
- `403` - Insufficient permissions
- `404` - Room not found

---

### Delete Room

Delete a room (managers only).

**Endpoint:** `DELETE /api/rooms/:id`

**Access:** Manager/Admin only

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Room deleted successfully"
}
```

**Errors:**
- `401` - Not authenticated
- `403` - Insufficient permissions
- `404` - Room not found
- `409` - Cannot delete room with active bookings

---

## Booking Endpoints

### Get All Bookings

Get bookings (filtered by user role).

**Endpoint:** `GET /api/bookings`

**Access:** Authenticated users

**Query Parameters:**
- `status` (optional) - Filter by status: `pending`, `confirmed`, `checked-in`, `checked-out`, `cancelled`
- `userId` (optional) - Filter by user (managers only)
- `roomId` (optional) - Filter by room

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "bookingId": "uuid-here",
      "userId": "user-uuid",
      "roomId": "room-uuid",
      "checkInDate": "2026-05-25",
      "checkOutDate": "2026-05-27",
      "totalPrice": 24898,
      "status": "confirmed",
      "guestName": "John Doe",
      "guestEmail": "john@example.com",
      "guestPhone": "+91-9876543210",
      "numberOfGuests": 2,
      "room": {
        "roomNumber": "101",
        "type": "double"
      }
    }
  ]
}
```

**Note:** Guests only see their own bookings. Staff and managers see all bookings.

---

### Get Booking by ID

Get details of a specific booking.

**Endpoint:** `GET /api/bookings/:id`

**Access:** Authenticated users (own bookings or manager/staff)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "bookingId": "uuid-here",
    "userId": "user-uuid",
    "roomId": "room-uuid",
    "checkInDate": "2026-05-25",
    "checkOutDate": "2026-05-27",
    "totalPrice": 24898,
    "status": "confirmed",
    "guestName": "John Doe",
    "guestEmail": "john@example.com",
    "guestPhone": "+91-9876543210",
    "numberOfGuests": 2,
    "specialRequests": "Late check-in",
    "helpRequest": {
      "status": "none"
    }
  }
}
```

**Errors:**
- `401` - Not authenticated
- `403` - Cannot access other user's booking
- `404` - Booking not found

---

### Create Booking

Create a new booking.

**Endpoint:** `POST /api/bookings`

**Access:** Authenticated users

**Request Body:**
```json
{
  "roomId": "room-uuid",
  "checkInDate": "2026-05-25",
  "checkOutDate": "2026-05-27",
  "guestName": "John Doe",
  "guestEmail": "john@example.com",
  "guestPhone": "+91-9876543210",
  "numberOfGuests": 2,
  "specialRequests": "Late check-in"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "bookingId": "uuid-here",
    "roomId": "room-uuid",
    "checkInDate": "2026-05-25",
    "checkOutDate": "2026-05-27",
    "totalPrice": 24898,
    "status": "pending"
  }
}
```

**Errors:**
- `400` - Validation error (invalid dates, room not available)
- `401` - Not authenticated
- `404` - Room not found

---

### Update Booking

Update booking details.

**Endpoint:** `PUT /api/bookings/:id`

**Access:** Authenticated users (own bookings or manager)

**Request Body:**
```json
{
  "status": "confirmed",
  "specialRequests": "Early check-in"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "bookingId": "uuid-here",
    "status": "confirmed"
  }
}
```

**Errors:**
- `400` - Validation error
- `401` - Not authenticated
- `403` - Cannot update other user's booking
- `404` - Booking not found

---

### Cancel Booking

Cancel a booking.

**Endpoint:** `DELETE /api/bookings/:id`

**Access:** Authenticated users (own bookings or manager)

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Booking cancelled successfully"
}
```

**Errors:**
- `401` - Not authenticated
- `403` - Cannot cancel other user's booking
- `404` - Booking not found
- `409` - Cannot cancel checked-in booking

---

## Help Request Endpoints

### Request Help

Submit a help request for a booking (guests only).

**Endpoint:** `POST /api/bookings/:id/help`

**Access:** Guest (booking owner)

**Request Body:**
```json
{
  "description": "Need extra towels and toiletries"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "bookingId": "uuid-here",
    "helpRequest": {
      "description": "Need extra towels and toiletries",
      "status": "pending",
      "requestedAt": "2026-05-21T10:30:00Z"
    }
  }
}
```

**Errors:**
- `400` - Validation error
- `401` - Not authenticated
- `403` - Not booking owner
- `404` - Booking not found

---

### Get All Help Requests

Get all help requests (managers only).

**Endpoint:** `GET /api/bookings/help/requests`

**Access:** Manager/Admin only

**Query Parameters:**
- `status` (optional) - Filter by status: `pending`, `assigned`, `resolved`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "bookingId": "uuid-here",
      "guestName": "John Doe",
      "roomNumber": "101",
      "helpRequest": {
        "description": "Need extra towels",
        "status": "pending",
        "requestedAt": "2026-05-21T10:30:00Z"
      }
    }
  ]
}
```

**Errors:**
- `401` - Not authenticated
- `403` - Insufficient permissions

---

### Get Assigned Help Requests

Get help requests assigned to staff member.

**Endpoint:** `GET /api/bookings/help/assigned`

**Access:** Staff only

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "bookingId": "uuid-here",
      "guestName": "John Doe",
      "roomNumber": "101",
      "helpRequest": {
        "description": "Need extra towels",
        "status": "assigned",
        "assignedTo": "staff-uuid",
        "managerNotes": "Priority request",
        "requestedAt": "2026-05-21T10:30:00Z"
      }
    }
  ]
}
```

**Errors:**
- `401` - Not authenticated
- `403` - Insufficient permissions

---

### Assign Help Request

Assign help request to staff (managers only).

**Endpoint:** `PUT /api/bookings/:id/help/assign`

**Access:** Manager/Admin only

**Request Body:**
```json
{
  "assignedTo": "staff-user-uuid",
  "managerNotes": "Priority request - guest is VIP"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "bookingId": "uuid-here",
    "helpRequest": {
      "status": "assigned",
      "assignedTo": "staff-user-uuid",
      "managerNotes": "Priority request - guest is VIP"
    }
  }
}
```

**Errors:**
- `400` - Validation error
- `401` - Not authenticated
- `403` - Insufficient permissions
- `404` - Booking or staff not found

---

### Resolve Help Request

Mark help request as resolved.

**Endpoint:** `PUT /api/bookings/:id/help/resolve`

**Access:** Staff (assigned) or Manager/Admin

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "bookingId": "uuid-here",
    "helpRequest": {
      "status": "resolved",
      "resolvedAt": "2026-05-21T11:00:00Z",
      "resolvedBy": "staff-uuid"
    }
  }
}
```

**Errors:**
- `401` - Not authenticated
- `403` - Not assigned to this request
- `404` - Booking not found

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": "Error message here",
  "statusCode": 400
}
```

### Common Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (not authenticated)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

---

## Rate Limiting

API requests are rate-limited to prevent abuse:

- **Limit:** 100 requests per 15 minutes per IP
- **Headers:**
  - `X-RateLimit-Limit`: Maximum requests allowed
  - `X-RateLimit-Remaining`: Requests remaining
  - `X-RateLimit-Reset`: Time when limit resets

**Response when limit exceeded:** `429 Too Many Requests`
```json
{
  "success": false,
  "error": "Too many requests, please try again later",
  "statusCode": 429
}
```

---

**Made with Bob** 🤖