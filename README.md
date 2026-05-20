# SoleX — Shoes Store

A full-stack e-commerce application for a shoes store, built with **React (Vite)** on the frontend and **Laravel 10** on the backend, using JWT authentication.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router v7 |
| UI / Animations | Headless UI, Framer Motion, Lucide React, React Icons |
| Charts | Recharts |
| HTTP Client | Axios |
| Backend | Laravel 10, PHP 8.1+ |
| Auth | JWT (tymon/jwt-auth) |
| Database | SQLite (default) / MySQL |

---

## Features

### Storefront
- Browse products with category filtering
- Product detail page with color/image selection
- Shopping cart (persisted in context)
- Wishlist toggle
- Checkout with address entry
- Order history and detail view
- User registration, login, and profile management

### Admin Panel (`/admin`)
- Dashboard with sales analytics and charts
- Product management (CRUD + image upload)
- Category management
- Order management and status updates
- Customer management with account toggle

---

## Project Structure

```
shoes-store/
├── backend/        # Laravel 10 API
│   ├── app/
│   │   ├── Http/Controllers/Api/
│   │   │   ├── Admin/       # Admin CRUD controllers
│   │   │   ├── Store/       # Customer-facing controllers
│   │   │   └── AuthController.php
│   │   └── Models/          # Eloquent models
│   ├── database/migrations/
│   └── routes/api.php
├── frontend/       # React + Vite SPA
│   ├── src/
│   │   ├── api/             # Axios service modules
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # Auth, Cart, Wishlist contexts
│   │   └── pages/
│   │       ├── admin/       # Admin panel pages
│   │       └── store/       # Customer-facing pages
│   └── vite.config.js
└── start.sh        # One-command dev startup
```

---

## Getting Started

### Prerequisites
- PHP 8.1+, Composer
- Node.js 18+, npm
- (Optional) MySQL — SQLite is used by default

### 1. Backend Setup

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan serve --port=8000
```

> For SQLite (default): set `DB_CONNECTION=sqlite` in `.env` and create `database/shoes_store.sqlite`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### One-command Start (macOS / Linux)

```bash
chmod +x start.sh
./start.sh
```

---

## Running the App

| URL | Description |
|-----|-------------|
| `http://localhost:5173` | Customer storefront |
| `http://localhost:5173/admin` | Admin panel |
| `http://localhost:8000/api` | Laravel API |

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@shoesstore.com | password |
| Customer | john@example.com | password |

---

## API Overview

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/register` | Register a new user |
| POST | `/api/login` | Login and receive JWT |
| GET | `/api/products` | List all products |
| GET | `/api/products/featured` | Featured products |
| GET | `/api/products/{id}` | Product detail |
| GET | `/api/categories` | All categories |

### Authenticated (Customer)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/profile` | Get profile |
| PUT | `/api/profile` | Update profile |
| GET/POST | `/api/wishlist` | Manage wishlist |
| GET/POST | `/api/orders` | List / place orders |
| POST | `/api/orders/{id}/cancel` | Cancel an order |

### Admin (`/api/admin/...`)
- Dashboard stats
- Full CRUD for products, categories, orders
- Customer management with status toggle

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and update:

```env
APP_KEY=          # generated via php artisan key:generate
JWT_SECRET=       # generated via php artisan jwt:secret
DB_CONNECTION=sqlite
DB_DATABASE=/absolute/path/to/database/shoes_store.sqlite
```

---

## License

MIT
