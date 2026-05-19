# Help Request System - Troubleshooting Guide

## Issue: UI Not Showing Anything

If the dashboard is not displaying content after implementing the help request system, check the following:

### 1. Browser Console Errors
Open browser developer tools (F12) and check the Console tab for:
- TypeScript compilation errors
- Angular template errors
- HTTP request errors
- Missing service injection errors

### 2. Common Issues and Fixes

#### Issue: "Cannot read property of undefined"
**Cause**: Data not loaded yet or API returning unexpected structure
**Fix**: Add null checks in templates
```html
<!-- Instead of -->
{{booking.room.roomNumber}}

<!-- Use -->
{{booking.room && booking.room.roomNumber ? booking.room.roomNumber : 'N/A'}}
```

#### Issue: "Property does not exist on type"
**Cause**: TypeScript strict mode or missing property
**Fix**: Check that all properties are defined in component

#### Issue: Empty dashboard
**Cause**: API not returning data or wrong user role
**Fix**: 
1. Check network tab for API responses
2. Verify user role in localStorage
3. Check that backend is running

### 3. Verification Steps

#### Step 1: Check Backend is Running
```bash
# Terminal 1 - Backend
npm run dev
# Should show: Server running on port 5000
```

#### Step 2: Check Frontend is Running
```bash
# Terminal 2 - Frontend
cd client
ng serve
# Should show: Compiled successfully
```

#### Step 3: Check API Endpoints
Test in browser or Postman:
- GET http://localhost:5000/api/auth/users (requires manager token)
- GET http://localhost:5000/api/bookings (requires auth token)
- GET http://localhost:5000/api/bookings/help/requests (requires manager token)

#### Step 4: Check User Authentication
1. Login as manager/admin
2. Open browser DevTools > Application > Local Storage
3. Verify `currentUser` and `token` exist
4. Check user role is correct

### 4. Quick Fixes

#### If Dashboard is Blank
1. Check browser console for errors
2. Verify Angular is compiling without errors
3. Check that all services are injected properly
4. Verify API endpoints are accessible

#### If Help Request Section Not Showing
1. Verify user role is 'manager' or 'admin'
2. Check that `loadHelpRequests()` is being called
3. Verify API endpoint `/api/bookings/help/requests` works
4. Check network tab for failed requests

#### If Staff Dropdown is Empty
1. Verify `/api/auth/users` endpoint works
2. Check that `loadAllStaff()` is being called
3. Verify there are users with 'staff' role in database
4. Check browser console for errors

### 5. Database Issues

#### No Staff Members
Create staff users:
```javascript
// Register a staff member via API or directly in database
POST /api/auth/register
{
  "name": "John Staff",
  "email": "staff@hotel.com",
  "password": "password123",
  "role": "staff",
  "phone": "1234567890"
}
```

#### No Bookings
Create test bookings via the booking page or seed data

### 6. Files Modified

Check these files for syntax errors:
- `src/models/BookingDynamoDB.js` - Added helpRequest field
- `src/controllers/bookingControllerDynamoDB.js` - Added 5 new functions
- `src/routes/bookings.js` - Added help request routes
- `src/routes/auth.js` - Added users endpoint
- `src/controllers/authControllerDynamoDB.js` - Added getUsers function
- `client/src/app/services/booking.service.ts` - Added help request methods
- `client/src/app/services/auth.service.ts` - Added getUsers method
- `client/src/app/components/dashboard/dashboard.component.ts` - Added help request logic
- `client/src/app/components/dashboard/dashboard.component.html` - Added help request UI

### 7. Testing Checklist

- [ ] Backend server starts without errors
- [ ] Frontend compiles without errors
- [ ] Can login as guest
- [ ] Can login as manager
- [ ] Can login as staff
- [ ] Guest can see their bookings
- [ ] Guest can request help on booking
- [ ] Manager can see help requests
- [ ] Manager can see staff list
- [ ] Manager can assign help request to staff
- [ ] Staff can see assigned help requests
- [ ] Staff can mark help request as resolved
- [ ] Manager can see occupied rooms
- [ ] Manager can check in/out guests
- [ ] Manager can see available rooms

### 8. Rollback Instructions

If issues persist, you can rollback specific changes:

1. Remove help request routes from `src/routes/bookings.js`
2. Comment out help request sections in dashboard HTML
3. Remove help request methods from dashboard component
4. Restart both backend and frontend servers

### 9. Contact Points

- Backend API: http://localhost:5000/api
- Frontend: http://localhost:4200
- Database: DynamoDB Local on port 8000

---
Made with Bob