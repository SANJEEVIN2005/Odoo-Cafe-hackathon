#!/bin/bash

# Odoo Cafe POS - Startup Script
echo "================================================"
echo "   Odoo Cafe POS System - Starting Up"
echo "================================================"

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js not found. Please install Node.js 18+."
    exit 1
fi

echo ""
echo "Step 1: Installing backend dependencies..."
cd backend
npm install
echo "Backend dependencies installed."

echo ""
echo "Step 2: Building backend..."
npm run build
echo "Backend built successfully."

echo ""
echo "Step 3: Installing frontend dependencies..."
cd ../frontend
npm install
echo "Frontend dependencies installed."

cd ..

echo ""
echo "================================================"
echo "   Starting Servers"
echo "================================================"
echo ""
echo "Backend will start on: http://localhost:3001"
echo "Frontend will start on: http://localhost:3000"
echo ""
echo "Default Admin Login:"
echo "  Email:    admin@cafe.com"
echo "  Password: admin123"
echo ""

# Start backend in background
cd backend
node dist/index.js &
BACKEND_PID=$!
echo "Backend started (PID: $BACKEND_PID)"

cd ../frontend
echo "Starting frontend..."
npx next start &
FRONTEND_PID=$!

echo ""
echo "================================================"
echo "   App is running!"
echo "   Open: http://localhost:3000"
echo "   Press Ctrl+C to stop both servers"
echo "================================================"

# Wait and cleanup
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
