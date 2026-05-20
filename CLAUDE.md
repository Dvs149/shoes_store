# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**SoleX** — full-stack shoes e-commerce app.
- **Frontend**: React 19 + Vite + Tailwind CSS 4 (`frontend/`)
- **Backend**: Laravel 10 + JWT auth (`backend/`)
- **Database**: MySQL via XAMPP (`dvs149_shoes`), socket at `/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock`

## Commands

### Start both servers
```bash
./start.sh          # starts backend :8000 + frontend :5173, Ctrl+C stops both
```

### Frontend (`cd frontend`)
```bash
npm run dev         # dev server on :5173
npm run build       # production build
npm run lint        # ESLint
```

### Backend (`cd backend`)
```bash
php artisan serve --port=8000
php artisan migrate
php artisan migrate:fresh --seed
php artisan db:seed
php artisan test                    # run all tests
php artisan test --filter TestName  # run single test
```

## Architecture

### Request flow
Vite proxies all `/api` requests to `http://localhost:8000` (configured in `frontend/vite.config.js`). The axios instance in `frontend/src/api/axios.js` attaches the JWT from `localStorage` to every request and handles 401 (session expired) and 403 `account_deactivated` by clearing auth and redirecting to `/login`.

### Auth
- JWT via `tymon/jwt-auth`. Token stored in `localStorage` as `token`, user object as `user`.
- Two roles: `admin` and `customer`. Role checked via `AdminMiddleware` on the backend and `AdminRoute` guard on the frontend.
- `EnsureUserIsActive` middleware blocks deactivated accounts on every protected route.
- `AuthContext` (`frontend/src/context/AuthContext.jsx`) exposes `user`, `saveAuth`, `clearAuth`, `refreshUser`, and `isAdmin`.

### Frontend state
- **Cart** — `CartContext`: cart items keyed by `${product.id}-${size}-${color}`, persisted to `localStorage`.
- **Wishlist** — `WishlistContext`: synced with backend API.
- **Auth** — `AuthContext`: initialized from `localStorage` on mount.

### API structure (backend)
All routes are in `backend/routes/api.php`:
- Public: products, categories, auth
- `jwt.auth + user.active` middleware: customer profile, wishlist, orders
- `jwt.auth + user.active + admin` middleware, prefix `/admin`: dashboard, product/category/order/customer CRUD

Controllers are split into `Api/Admin/` and `Api/Store/` namespaces.

### Product model
`sizes`, `colors`, and `color_images` are JSON columns cast to arrays. `color_images` is a `{hexColor: imageUrl}` map. `sale_price` takes precedence over `price` — use the `current_price` accessor or `sale_price ?? price` pattern.

### Dashboard charts
Uses `recharts`. Data comes from `GET /api/admin/dashboard` which returns `stats`, `monthlySales`, `ordersByStatus`, `recentOrders`, and `topProducts`. The `monthlySales` query uses `DATE_FORMAT` (MySQL-specific).

### Frontend API modules
Each file in `frontend/src/api/` exports thin wrappers around the shared axios instance:
- `auth.js` — register, login, logout, getMe
- `products.js` — store + admin product endpoints
- `orders.js` — store + admin order endpoints
- `customers.js` — admin customer endpoints
- `dashboard.js` — admin dashboard stats
