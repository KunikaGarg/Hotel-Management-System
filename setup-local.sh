#!/bin/bash

# Hotel Management System - DynamoDB Local Setup Script
# This script sets up the development environment with DynamoDB Local

echo "🏨 Hotel Management System - Local Setup"
echo "=========================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker Desktop first."
    echo "   Download from: https://www.docker.com/products/docker-desktop"
    exit 1
fi

echo "✅ Docker is installed"

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo "❌ Docker is not running. Please start Docker Desktop."
    exit 1
fi

echo "✅ Docker is running"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "✅ .env file created"
else
    echo "✅ .env file already exists"
fi

# Install npm dependencies
echo ""
echo "📦 Installing npm dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install npm dependencies"
    exit 1
fi

echo "✅ Dependencies installed"

# Start DynamoDB Local
echo ""
echo "🚀 Starting DynamoDB Local..."
docker-compose up -d

if [ $? -ne 0 ]; then
    echo "❌ Failed to start DynamoDB Local"
    exit 1
fi

echo "✅ DynamoDB Local started"

# Wait for DynamoDB Local to be ready
echo ""
echo "⏳ Waiting for DynamoDB Local to be ready..."
sleep 5

# Check if DynamoDB Local is accessible
if curl -s http://localhost:8000 > /dev/null; then
    echo "✅ DynamoDB Local is ready"
else
    echo "⚠️  DynamoDB Local might not be ready yet. Please wait a moment."
fi

echo ""
echo "=========================================="
echo "✨ Setup Complete!"
echo "=========================================="
echo ""
echo "📍 DynamoDB Local: http://localhost:8000"
echo "📍 Admin UI: http://localhost:8001"
echo ""
echo "To start the application:"
echo "  npm run dev"
echo ""
echo "To stop DynamoDB Local:"
echo "  docker-compose down"
echo ""
echo "For more information, see DYNAMODB-LOCAL-SETUP.md"
echo ""

# Made with Bob
