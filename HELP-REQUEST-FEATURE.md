# Help Request Feature Documentation

## Overview
This feature allows guests to request help for their bookings, managers to view and assign help requests to staff, and staff to view and resolve their assigned help requests.

## Features Implemented

### 1. Backend Changes

#### Database Model (src/models/Booking.js)
Added `helpRequest` field to the Booking schema with the following structure:
```javascript
helpRequest: {
  description: String,           // Guest's description of help needed
  status: String,                // 'none', 'pending', 'assigned', 'resolved'
  assignedTo: ObjectId,          // Reference to staff User
  requestedAt: Date,             // When help was requested
  resolvedAt: Date,              // When help was resolved
  resolvedBy: ObjectId,          // Reference to User who resolved it
  managerNotes: String           // Manager's notes for staff
}
```

#### API Routes (src/routes/bookings.js)
New endpoints added:
- `POST /api/bookings/:id/help` - Guest submits help request
- `GET /api/bookings/help/requests` - Manager views all pending/assigned help requests
- `GET /api/bookings/help/assigned` - Staff views their assigned help requests
- `PUT /api/bookings/:id/help/assign` - Manager assigns help request to staff
- `PUT /api/bookings/:id/help/resolve` - Manager/Staff marks help request as resolved

#### Controller Functions (src/controllers/bookingController.js)
New functions:
- `submitHelpRequest()` - Allows guests to submit help requests
- `getHelpRequests()` - Returns all pending/assigned help requests for managers
- `assignHelpRequest()` - Allows managers to assign help requests to staff
- `resolveHelpRequest()` - Allows managers/staff to mark help requests as resolved
- `getAssignedHelpRequests()` - Returns help requests assigned to specific staff

### 2. Frontend Changes

#### Booking Service (client/src/app/services/booking.service.ts)
New methods added:
- `submitHelpRequest(id, description)` - Submit help request
- `getHelpRequests()` - Get all help requests (manager)
- `assignHelpRequest(id, staffId, notes)` - Assign to staff (manager)
- `resolveHelpRequest(id)` - Mark as resolved
- `getAssignedHelpRequests()` - Get assigned requests (staff)

#### Dashboard Component (client/src/app/components/dashboard/)
Enhanced for all user roles:

**Guest View:**
- "Request Help" button for confirmed/checked-in bookings
- Help status badge showing current status
- Modal to submit help description
- Can only request help if no active help request exists

**Manager View:**
- New "Help Requests" section showing all pending/assigned requests
- Table with guest details, room, description, status
- "Assign" button to assign requests to staff
- "Resolve" button to mark as done
- Modal to select staff and add notes

**Staff View:**
- New "Assigned Help Requests" section
- Shows only help requests assigned to them
- Displays room, guest, description, manager notes
- "Mark Resolved" button to complete the request

## User Flow

### Guest Requesting Help
1. Guest logs into dashboard
2. Views their bookings (must be confirmed or checked-in)
3. Clicks "Request Help" button
4. Enters description of help needed in modal
5. Submits request
6. Status changes to "Pending"

### Manager Handling Help Requests
1. Manager logs into dashboard
2. Views "Help Requests" section
3. Sees all pending and assigned requests
4. For pending requests:
   - Clicks "Assign" button
   - Selects staff member from dropdown
   - Optionally adds notes for staff
   - Submits assignment
5. Can also directly mark as "Resolved"

### Staff Resolving Help Requests
1. Staff logs into dashboard
2. Views "Assigned Help Requests" section
3. Sees requests assigned to them with manager notes
4. Goes to room and assists guest
5. Clicks "Mark Resolved" button
6. Request is marked as resolved

## Authorization

- **Guests**: Can only submit help requests for their own bookings
- **Staff**: Can only view and resolve help requests assigned to them
- **Managers/Admins**: Can view all help requests, assign to staff, and resolve any request

## Status Flow

```
none → pending → assigned → resolved
         ↓          ↓
         └──────────┴──→ resolved (manager can skip assignment)
```

## API Endpoints Summary

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/bookings/:id/help` | Guest | Submit help request |
| GET | `/api/bookings/help/requests` | Manager/Admin | Get all help requests |
| GET | `/api/bookings/help/assigned` | Staff | Get assigned help requests |
| PUT | `/api/bookings/:id/help/assign` | Manager/Admin | Assign to staff |
| PUT | `/api/bookings/:id/help/resolve` | Manager/Admin/Staff | Mark as resolved |

## Testing Instructions

### 1. Test Guest Help Request
```bash
# Login as guest
# Navigate to dashboard
# Click "Request Help" on a confirmed booking
# Enter description and submit
# Verify status shows "Pending"
```

### 2. Test Manager Assignment
```bash
# Login as manager
# Navigate to dashboard
# View "Help Requests" section
# Click "Assign" on a pending request
# Select staff member
# Add notes (optional)
# Submit
# Verify status changes to "Assigned"
```

### 3. Test Staff Resolution
```bash
# Login as staff
# Navigate to dashboard
# View "Assigned Help Requests" section
# Click "Mark Resolved"
# Verify request disappears from list
```

## Files Modified

### Backend
- `src/models/Booking.js` - Added helpRequest schema
- `src/routes/bookings.js` - Added help request routes
- `src/controllers/bookingController.js` - Added help request controllers

### Frontend
- `client/src/app/services/booking.service.ts` - Added help request methods
- `client/src/app/components/dashboard/dashboard.component.ts` - Added help request logic
- `client/src/app/components/dashboard/dashboard.component.html` - Added help request UI

## Notes

- Help requests can only be submitted for confirmed or checked-in bookings
- Guests can only have one active help request per booking
- Once resolved, guests can submit a new help request if needed
- Manager notes are visible to assigned staff
- All help request actions are tracked with timestamps

## Future Enhancements

1. Email notifications when help is requested/assigned/resolved
2. Real-time updates using WebSockets
3. Help request history and analytics
4. Priority levels for help requests
5. Estimated resolution time tracking
6. Guest feedback after resolution
7. Help request categories (maintenance, housekeeping, etc.)

---
Made with Bob