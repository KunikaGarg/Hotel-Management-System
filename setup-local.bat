@echo off
REM Hotel Management System - DynamoDB Local Setup Script (Windows)
REM This script sets up the development environment with DynamoDB Local

echo.
echo 🏨 Hotel Management System - Local Setup
echo ==========================================
echo.

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed. Please install Docker Desktop first.
    echo    Download from: https://www.docker.com/products/docker-desktop
    exit /b 1
)

echo ✅ Docker is installed

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker Desktop.
    exit /b 1
)

echo ✅ Docker is running

REM Create .env file if it doesn't exist
if not exist .env (
    echo 📝 Creating .env file from .env.example...
    copy .env.example .env >nul
    echo ✅ .env file created
) else (
    echo ✅ .env file already exists
)

REM Install npm dependencies
echo.
echo 📦 Installing npm dependencies...
call npm install

if %errorlevel% neq 0 (
    echo ❌ Failed to install npm dependencies
    exit /b 1
)

echo ✅ Dependencies installed

REM Start DynamoDB Local
echo.
echo 🚀 Starting DynamoDB Local...
docker-compose up -d

if %errorlevel% neq 0 (
    echo ❌ Failed to start DynamoDB Local
    exit /b 1
)

echo ✅ DynamoDB Local started

REM Wait for DynamoDB Local to be ready
echo.
echo ⏳ Waiting for DynamoDB Local to be ready...
timeout /t 5 /nobreak >nul

REM Check if DynamoDB Local is accessible
curl -s http://localhost:8000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ DynamoDB Local is ready
) else (
    echo ⚠️  DynamoDB Local might not be ready yet. Please wait a moment.
)

echo.
echo ==========================================
echo ✨ Setup Complete!
echo ==========================================
echo.
echo 📍 DynamoDB Local: http://localhost:8000
echo 📍 Admin UI: http://localhost:8001
echo.
echo To start the application:
echo   npm run dev
echo.
echo To stop DynamoDB Local:
echo   docker-compose down
echo.
echo For more information, see DYNAMODB-LOCAL-SETUP.md
echo.
pause

@REM Made with Bob
