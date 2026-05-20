#!/bin/bash
echo "Starting SoleX Shoes Store..."

cleanup() {
  echo ""
  echo "Stopping all servers..."
  kill -- -$BACKEND_PID -$FRONTEND_PID 2>/dev/null
  wait $BACKEND_PID $FRONTEND_PID 2>/dev/null
  echo "All servers stopped."
  exit 0
}

trap cleanup SIGINT SIGTERM

set -m

# Start Laravel backend
cd "$(dirname "$0")/backend"
php artisan serve --port=8000 &
BACKEND_PID=$!
echo "Laravel API started on http://localhost:8000 (PID: $BACKEND_PID)"

# Start React frontend
cd "$(dirname "$0")/frontend"
npm run dev &
FRONTEND_PID=$!
echo "React App started on http://localhost:5173 (PID: $FRONTEND_PID)"

echo ""
echo "==================================="
echo "  SoleX Shoes Store is running!"
echo "==================================="
echo "  Storefront: http://localhost:5173"
echo "  Admin:      http://localhost:5173/admin"
echo "  API:        http://localhost:8000/api"
echo ""
echo "  Admin login: admin@shoesstore.com / password"
echo "  Customer:    john@example.com / password"
echo "==================================="
echo ""
echo "Press Ctrl+C to stop all servers"

wait
