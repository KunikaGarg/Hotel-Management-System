# 🐳 Docker Configuration

This directory contains Docker Compose configurations for the Hotel Management System.

## Files

- **docker-compose.yml** - Basic configuration for DynamoDB Local
- **docker-compose.microservices.yml** - Full microservices architecture with all services

## Quick Start

### Development (DynamoDB Only)

```bash
# From project root
docker-compose -f config/docker-compose.yml up dynamodb-local
```

### Full Microservices Stack

```bash
# From project root
docker-compose -f config/docker-compose.microservices.yml up
```

## Usage

### Start Services

```bash
# Start DynamoDB Local only
docker-compose -f config/docker-compose.yml up dynamodb-local

# Start DynamoDB with Admin UI
docker-compose -f config/docker-compose.yml up dynamodb-local dynamodb-admin

# Start all microservices
docker-compose -f config/docker-compose.microservices.yml up

# Start in detached mode
docker-compose -f config/docker-compose.yml up -d
```

### Stop Services

```bash
# Stop services
docker-compose -f config/docker-compose.yml down

# Stop and remove volumes
docker-compose -f config/docker-compose.yml down -v
```

### View Logs

```bash
# View all logs
docker-compose -f config/docker-compose.yml logs

# Follow logs
docker-compose -f config/docker-compose.yml logs -f

# View specific service logs
docker-compose -f config/docker-compose.yml logs dynamodb-local
```

## Services

### DynamoDB Local (Port 8000)

Local DynamoDB instance for development.

**Access:** http://localhost:8000

**AWS CLI Usage:**
```bash
aws dynamodb list-tables --endpoint-url http://localhost:8000
```

### DynamoDB Admin (Port 8001)

Web UI for managing DynamoDB Local.

**Access:** http://localhost:8001

### Microservices (Ports 3000-3003)

When using `docker-compose.microservices.yml`:

- **API Gateway:** http://localhost:3000
- **Auth Service:** http://localhost:3001
- **Room Service:** http://localhost:3002
- **Booking Service:** http://localhost:3003

## Environment Variables

Create a `.env` file in the project root:

```env
# JWT Configuration
JWT_SECRET=your-super-secret-key

# DynamoDB Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=local
AWS_SECRET_ACCESS_KEY=local
```

## Volumes

### DynamoDB Data Persistence

Data is persisted in Docker volumes:

```bash
# List volumes
docker volume ls

# Inspect volume
docker volume inspect context-studio-lab_dynamodb-data

# Remove volume (deletes all data)
docker volume rm context-studio-lab_dynamodb-data
```

## Troubleshooting

### Port Already in Use

```bash
# Check what's using the port
netstat -ano | findstr :8000

# Kill the process (Windows)
taskkill /PID <process_id> /F
```

### Container Won't Start

```bash
# Remove old containers
docker-compose -f config/docker-compose.yml down
docker system prune -a

# Rebuild images
docker-compose -f config/docker-compose.microservices.yml build --no-cache
```

### Data Not Persisting

Ensure volumes are properly configured in docker-compose.yml:

```yaml
volumes:
  dynamodb-data:
```

## Production Deployment

For production, use AWS DynamoDB instead of DynamoDB Local:

1. Update environment variables to use AWS credentials
2. Change `DYNAMODB_ENDPOINT` to AWS endpoint
3. Use proper security groups and IAM roles

---

**Made with Bob** 🤖