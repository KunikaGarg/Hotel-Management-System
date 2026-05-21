# 🐛 Troubleshooting Guide

Common issues and solutions for the Hotel Management System.

## Table of Contents

- [Installation Issues](#installation-issues)
- [Database Issues](#database-issues)
- [Backend Issues](#backend-issues)
- [Frontend Issues](#frontend-issues)
- [Authentication Issues](#authentication-issues)
- [Docker Issues](#docker-issues)
- [Performance Issues](#performance-issues)

---

## Installation Issues

### Node Modules Installation Fails

**Problem:** `npm install` fails with errors

**Solutions:**

1. **Clear npm cache:**
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

2. **Check Node.js version:**
```bash
node --version  # Should be 14+
npm --version   # Should be 6+
```

3. **Use specific npm version:**
```bash
npm install -g npm@8
```

4. **Check for permission issues (Linux/Mac):**
```bash
sudo chown -R $USER:$USER ~/.npm
sudo chown -R $USER:$USER node_modules
```

### Python/Build Tools Missing

**Problem:** `node-gyp` errors during installation

**Solutions:**

**Windows:**
```bash
npm install --global windows-build-tools
```

**Mac:**
```bash
xcode-select --install
```

**Linux:**
```bash
sudo apt-get install build-essential
```

---

## Database Issues

### Cannot Connect to DynamoDB Local

**Problem:** Backend can't connect to DynamoDB

**Symptoms:**
- Error: `ECONNREFUSED 127.0.0.1:8000`
- Backend crashes on startup

**Solutions:**

1. **Check if DynamoDB is running:**
```bash
docker ps | grep dynamodb
```

2. **Start DynamoDB:**
```bash
docker-compose up dynamodb-local
```

3. **Check port availability:**
```bash
# Windows
netstat -ano | findstr :8000

# Linux/Mac
lsof -i :8000
```

4. **Restart DynamoDB:**
```bash
docker-compose down
docker-compose up dynamodb-local
```

5. **Check Docker logs:**
```bash
docker logs dynamodb-local
```

### Tables Not Created

**Problem:** Tables don't exist in DynamoDB

**Solutions:**

1. **Run seed script:**
```bash
npm run seed-dynamodb
```

2. **Manually create tables:**
```bash
aws dynamodb create-table \
  --table-name hotel_users \
  --attribute-definitions AttributeName=userId,AttributeType=S \
  --key-schema AttributeName=userId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --endpoint-url http://localhost:8000
```

3. **Check existing tables:**
```bash
aws dynamodb list-tables --endpoint-url http://localhost:8000
```

### Data Not Persisting

**Problem:** Data disappears after restart

**Solutions:**

1. **Use Docker volumes:**
```yaml
# In docker-compose.yml
volumes:
  - dynamodb-data:/home/dynamodblocal/data
```

2. **Check volume exists:**
```bash
docker volume ls
```

3. **Use shared database:**
```bash
docker run -p 8000:8000 amazon/dynamodb-local -jar DynamoDBLocal.jar -sharedDb
```

---

## Backend Issues

### Backend Won't Start

**Problem:** `npm run dev` fails

**Solutions:**

1. **Check environment variables:**
```bash
# Verify .env file exists
cat .env

# Check required variables
PORT=5000
JWT_SECRET=your-secret
DYNAMODB_ENDPOINT=http://localhost:8000
```

2. **Check port availability:**
```bash
# Windows
netstat -ano | findstr :5000

# Linux/Mac
lsof -i :5000
```

3. **Kill process using port:**
```bash
# Windows
taskkill /PID <process_id> /F

# Linux/Mac
kill -9 <process_id>
```

4. **Check for syntax errors:**
```bash
node src/server.js
```

### JWT Token Errors

**Problem:** "Invalid token" or "Token expired"

**Solutions:**

1. **Clear localStorage:**
```javascript
// In browser console
localStorage.clear()
```

2. **Check JWT_SECRET:**
```bash
# Ensure same secret in .env
JWT_SECRET=your-secret-key
```

3. **Verify token format:**
```javascript
// Should be: Bearer <token>
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### CORS Errors

**Problem:** "Access-Control-Allow-Origin" errors

**Solutions:**

1. **Check CORS configuration:**
```javascript
// In server.js
app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true
}));
```

2. **Verify frontend URL:**
```javascript
// In Angular environment
apiUrl: 'http://localhost:5000'
```

3. **Check proxy configuration:**
```json
// client/proxy.conf.json
{
  "/api": {
    "target": "http://localhost:5000",
    "secure": false
  }
}
```

---

## Frontend Issues

### Angular Compilation Errors

**Problem:** Frontend won't compile

**Solutions:**

1. **Clear Angular cache:**
```bash
cd client
rm -rf node_modules .angular
npm install
```

2. **Check TypeScript version:**
```bash
npm list typescript
```

3. **Update Angular CLI:**
```bash
npm install -g @angular/cli@latest
```

### Blank Dashboard/No Data Showing

**Problem:** Dashboard loads but shows no content

**Solutions:**

1. **Check browser console:**
   - Open DevTools (F12)
   - Look for JavaScript errors
   - Check Network tab for failed API calls

2. **Verify API responses:**
```bash
# Test API endpoints
curl http://localhost:5000/api/rooms
curl -H "Authorization: Bearer <token>" http://localhost:5000/api/bookings
```

3. **Check authentication:**
```javascript
// In browser console
console.log(localStorage.getItem('token'));
console.log(localStorage.getItem('currentUser'));
```

4. **Verify user role:**
```javascript
// Should match expected role
const user = JSON.parse(localStorage.getItem('currentUser'));
console.log(user.role); // 'manager', 'staff', or 'guest'
```

5. **Add null checks in templates:**
```html
<!-- Instead of -->
{{booking.room.roomNumber}}

<!-- Use -->
{{booking?.room?.roomNumber || 'N/A'}}
```

### Routing Issues

**Problem:** Routes not working or 404 errors

**Solutions:**

1. **Check route configuration:**
```typescript
// app-routing.module.ts
const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  // ...
];
```

2. **Verify base href:**
```html
<!-- index.html -->
<base href="/">
```

3. **Check route guards:**
```typescript
// Ensure AuthGuard is properly implemented
canActivate: [AuthGuard]
```

---

## Authentication Issues

### Login Fails

**Problem:** Cannot login with correct credentials

**Solutions:**

1. **Check user exists:**
```bash
aws dynamodb scan --table-name hotel_users --endpoint-url http://localhost:8000
```

2. **Verify password hashing:**
```javascript
// Test password comparison
const bcrypt = require('bcryptjs');
const match = await bcrypt.compare('password123', hashedPassword);
```

3. **Check backend logs:**
```bash
# Look for authentication errors
npm run dev
```

4. **Reset user password:**
```bash
node scripts/reset-password.js user@example.com
```

### Session Expires Too Quickly

**Problem:** User logged out frequently

**Solutions:**

1. **Increase JWT expiration:**
```env
# .env
JWT_EXPIRE=30d
```

2. **Implement refresh tokens:**
```javascript
// Add refresh token logic
const refreshToken = jwt.sign({ id: user.id }, secret, { expiresIn: '90d' });
```

---

## Docker Issues

### Docker Container Won't Start

**Problem:** `docker-compose up` fails

**Solutions:**

1. **Check Docker is running:**
```bash
docker --version
docker ps
```

2. **Check port conflicts:**
```bash
docker-compose down
docker ps -a
```

3. **Remove old containers:**
```bash
docker-compose down -v
docker system prune -a
```

4. **Check Docker logs:**
```bash
docker-compose logs dynamodb-local
```

### Volume Permission Issues

**Problem:** Permission denied errors

**Solutions:**

**Linux/Mac:**
```bash
sudo chown -R $USER:$USER ./data
chmod -R 755 ./data
```

**Windows:**
- Run Docker Desktop as Administrator
- Check WSL2 permissions

---

## Performance Issues

### Slow API Responses

**Problem:** API calls take too long

**Solutions:**

1. **Add pagination:**
```javascript
// Limit results
const limit = 20;
const params = {
  TableName: 'hotel_rooms',
  Limit: limit
};
```

2. **Use indexes:**
```javascript
// Query with GSI instead of scan
const params = {
  TableName: 'hotel_bookings',
  IndexName: 'userId-index',
  KeyConditionExpression: 'userId = :userId',
  ExpressionAttributeValues: {
    ':userId': userId
  }
};
```

3. **Enable caching:**
```javascript
// Add response caching
const cache = new Map();
app.use((req, res, next) => {
  const key = req.url;
  if (cache.has(key)) {
    return res.json(cache.get(key));
  }
  next();
});
```

### High Memory Usage

**Problem:** Application uses too much memory

**Solutions:**

1. **Limit concurrent connections:**
```javascript
// In server.js
server.maxConnections = 100;
```

2. **Use streaming for large responses:**
```javascript
// Stream data instead of loading all at once
res.setHeader('Content-Type', 'application/json');
stream.pipe(res);
```

3. **Monitor memory:**
```bash
# Check Node.js memory
node --max-old-space-size=4096 src/server.js
```

---

## Testing Checklist

Use this checklist to verify everything works:

- [ ] DynamoDB Local is running
- [ ] Backend starts without errors
- [ ] Frontend compiles successfully
- [ ] Can access http://localhost:4200
- [ ] Can login as guest
- [ ] Can login as staff
- [ ] Can login as manager
- [ ] Guest can view rooms
- [ ] Guest can create booking
- [ ] Guest can request help
- [ ] Manager can see all bookings
- [ ] Manager can assign help requests
- [ ] Staff can see assigned tasks
- [ ] Staff can resolve help requests

---

## Getting Help

If issues persist:

1. **Check logs:**
   - Backend: Terminal running `npm run dev`
   - Frontend: Browser console (F12)
   - Docker: `docker-compose logs`

2. **Enable debug mode:**
```env
NODE_ENV=development
DEBUG=*
```

3. **Test with curl:**
```bash
# Test API directly
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"manager@hotel.com","password":"password123"}'
```

4. **Review documentation:**
   - [SETUP.md](./SETUP.md)
   - [ARCHITECTURE.md](./ARCHITECTURE.md)
   - [API.md](./API.md)

---

**Made with Bob** 🤖