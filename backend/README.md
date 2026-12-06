# RentDesh Backend (Express.js + TypeScript + Prisma + PostgreSQL)

## Quick Start

1. Start PostgreSQL (via Docker Compose or your own PostgreSQL instance):
   ```bash
   cd backend
   docker compose up -d
   ```

2. Install dependencies and configure `.env`:
   ```bash
   npm install
   ```
   Update `backend/.env` if using an external PostgreSQL URL (e.g., Neon / Supabase / Render).

3. Push schema to PostgreSQL and seed RentDesh apartment data:
   ```bash
   npm run db:setup
   ```

4. Start the Express server on port `5000`:
   ```bash
   npm run dev
   ```

## API Endpoints

- `GET /health` — Server + PostgreSQL connection check
- `POST /jwt` — Issue JWT token for authenticated owner actions
- `GET /properties/public` — List properties (supports `location`, `propertyType`, `minPrice`, `maxPrice`, `sort`, `status`)
- `GET /properties` — List all properties
- `GET /properties/owner/:email` — List properties by owner email
- `GET /property/:id` & `GET /properties/:id` — Single property details
- `POST /property` — Create property (Bearer JWT required)
- `PUT /properties/:id` — Update property
- `PATCH /properties/approve/:id` — Approve property listing
- `PATCH /properties/reject/:id` — Reject property listing with feedback
- `DELETE /properties/:id` — Delete property listing
- `GET /bookings` — All bookings (Admin)
- `GET /bookings/:email` — Tenant bookings by email
- `GET /bookings/owner/:email` — Owner bookings by owner email
- `GET /bookings/single/:id` — Single booking details
- `POST /bookings` — Create booking
- `PATCH /bookings/:id/pay` — Mark booking as PAID
- `PATCH /bookings/:id/status` — Update booking status (`PENDING` / `APPROVED` / `REJECTED`)
- `GET /payment-history/:email` — Paid booking transactions for tenant
- `GET /favorites/ids/:userId` — List favorited property IDs
- `GET /favorites/:userId` — List full favorited property objects
- `POST /favorites` — Toggle favorite property
- `GET /reviews` — List all reviews
- `GET /reviews/tenant/:email` — List reviews by tenant email
- `GET /reviews/property/:propertyId` — List reviews for a property
- `POST /reviews` — Create review
- `GET /admin/stats` — Platform metrics & chart aggregations
- `GET /admin/users` — List all users
- `PATCH /admin/users/:id/role` — Update user role
