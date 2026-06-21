#!/bin/bash

# Odoo Cafe POS - Development Startup Script
echo "================================================"
echo "   Odoo Cafe POS System - DEV Mode"
echo "================================================"

echo ""
echo "Installing backend dependencies..."
cd backend && npm install
echo "Backend ready."

echo ""
echo "Installing frontend dependencies..."
cd ../frontend && npm install
echo "Frontend ready."

cd ..

echo ""
echo "Starting backend on port 3001..."
cd backend
npm run dev &
BACKEND_PID=$!

sleep 2

echo "Starting frontend on port 3000..."
cd ../frontend
npm run dev &
FRONTEND_PID=$!

echo ""
echo "================================================"
echo "   Dev servers running!"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:3001"
echo "   Admin:    admin@cafe.com / admin123"
echo "================================================"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
