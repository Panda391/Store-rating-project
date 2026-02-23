# Store Rating Platform

A full-stack web application for submitting and managing store ratings.

## Tech Stack
- **Backend:** NestJS + TypeORM + PostgreSQL
- **Frontend:** React + TypeScript + Vite
- **Auth:** JWT (JSON Web Tokens)

## Prerequisites
- Node.js 18+
- PostgreSQL 14+

## Setup

### 1. Database
```bash
# Create the database
psql -U postgres
CREATE DATABASE store_rating;
\q
```

### 2. Backend
```bash
cd backend

# Install dependencies
npm install

# Configure environment (edit .env if needed)
# Default: localhost:5432, postgres/postgres, database: store_rating

# Run database seed (creates admin + test users)
npm run seed

# Start the server
npm run start:dev
```

The backend runs on `http://localhost:3001`.

### 3. Frontend
```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The frontend runs on `http://localhost:5173`.

## Test Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@storerating.com | Admin@123 |
| Store Owner | owner@storerating.com | Owner@123 |
| Normal User | user@storerating.com | User@1234 |

## Features

### System Administrator
- Dashboard with total users, stores, and ratings
- Add new users (admin, normal, store owner) and stores
- View/filter/sort users and stores lists
- View user details (with store rating for store owners)

### Normal User
- Sign up and log in
- Browse all stores with search by name/address
- Submit ratings (1-5 stars) for stores
- Modify submitted ratings
- Change password

### Store Owner
- View dashboard with average rating and total ratings
- See list of users who rated their store
- Change password

## Form Validations
- **Name:** 20-60 characters
- **Address:** Max 400 characters
- **Password:** 8-16 characters, at least 1 uppercase + 1 special character
- **Email:** Standard email validation

## API Endpoints

### Auth
- `POST /api/auth/signup` — Register (normal users)
- `POST /api/auth/login` — Login (all roles)
- `PUT /api/auth/password` — Change password (authenticated)

### Users (Admin only)
- `POST /api/users` — Create user
- `GET /api/users` — List users (with filters/sort)
- `GET /api/users/:id` — User details

### Stores
- `POST /api/stores` — Create store (Admin)
- `GET /api/stores` — List stores (all authenticated users)
- `GET /api/stores/my-store` — Store owner's store details

### Ratings
- `POST /api/ratings` — Submit/update rating (Normal users)

### Dashboard
- `GET /api/dashboard/stats` — Platform stats (Admin)
