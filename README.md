<p align="center">
  <img src="public/huurbaken-logo.svg" alt="Huurbaken — Home & Rental Properties Logo" width="340" />
</p>

<h1 align="center">Huurbaken — Direct German Real-Estate Acquisition &amp; Rental Platform</h1>

<p align="center">
  Bilingual (<strong>Dutch <code>NL</code></strong> &amp; <strong>English <code>EN</code></strong>) full-stack web platform for buying rented houses and residential apartment buildings directly from property owners across Germany, complete with Tenant, Owner, and Admin dashboards.
</p>

---

## Live Deployments

- **Frontend (Next.js 16 App Router):** https://huurbaken-sigma.vercel.app
- **Backend API (Express + TypeScript + Prisma):** https://huurbaken-api.vercel.app
- **Backend Health Check:** https://huurbaken-api.vercel.app/health

---

## Brand Identity, Transparent Logo &amp; Favicon Assets

All brand icons use a **transparent background** (no background color box) featuring an architectural home-and-rental doorway emblem in Huurbaken's **3 primary colors** (`#009282`, `#0B1A18`, `#FFFFFF`).

| Asset | File Path | Usage |
| :--- | :--- | :--- |
| Primary Horizontal Logo | [`public/huurbaken-logo.svg`](public/huurbaken-logo.svg) | Light surfaces, README &amp; documentation |
| Dark Mode Horizontal Logo | [`public/huurbaken-logo-dark.svg`](public/huurbaken-logo-dark.svg) | Dark containers (`#0B1A18`) |
| Transparent Brand Icon | [`public/huurbaken-icon.svg`](public/huurbaken-icon.svg) | Navbar &amp; Footer mark |
| Browser Favicon &amp; App Icon | [`public/favicon.svg`](public/favicon.svg) &amp; [`src/app/icon.svg`](src/app/icon.svg) | Browser tab icon |
| Uploads Copy of Favicon | [`public/uploads/favicon.svg`](public/uploads/favicon.svg) | Duplicate favicon stored in `public/uploads/` |

### 3-Color Design System

- **Primary Emerald:** `#009282` (CTAs, active navigation pills, key highlights)
- **Primary Dark Charcoal-Teal:** `#0B1A18` (Hero overlays, dark banners, typography)
- **Clean Surface White:** `#FFFFFF` (Public canvas &amp; structured content cards)

---

## Why This Website Exists

Selling a **tenanted house or multi-unit residential building in Germany** through traditional real-estate brokers often leads to high commissions (`3%–7%`), months of delays, and tenant uncertainty.

**Huurbaken** solves this by giving German and Dutch landlords a **direct, confidential, commission-free channel** to:
1. Submit property details and rental figures online in under 2 minutes (`#sell-property`) so Huurbaken's acquisition team can contact them directly within 24–48 hours.
2. Browse and manage verified German rental homes (`Berlin`, `Munich`, `Hamburg`, `Frankfurt`, `Cologne`, `Stuttgart`, `Leipzig`, `Heidelberg`, etc.) in Euros (`€`).
3. Coordinate viewing appointments, property approvals, and tenant bookings seamlessly across **Owner**, **Tenant**, and **Admin** dashboards.

---

## A-to-Z Feature Summary

### A. Bilingual Support (`NL` / `EN`) &amp; Theme Mode
- Real-time **Dutch (`nl`) &amp; English (`en`)** language switch in the Navbar and Footer ([`LanguageContext.tsx`](src/context/LanguageContext.tsx)), persisted in `localStorage` (`"huurbaken-lang"`).
- Light / Dark mode switcher persisted cleanly in `localStorage` (`"huurbaken-theme"`).

### B. Homepage &amp; Public Experience (`max-w-[1200px]` Framed Layout)
- **3-Second Auto-Rotating Hero Banner ([`Banner.tsx`](src/component/Banner.tsx)):** Full-featured German acquisition hero slider with multi-filter search bar (city/location, property type, min/max rent in `€`) and primary CTA to `#sell-property`.
- **Direct Owner Acquisition Form ([`OwnerLeadForm.tsx`](src/component/OwnerLeadForm.tsx)):** Allows owners to submit name, email, phone, property type (`rented_house`, `apartment_building`, `multi_family`, `mixed_use`), German city/street, units count, monthly rent (`€`), asking price (`€`), and notes directly into PostgreSQL (`POST /leads`).
- **Featured Properties (`6` Cards) ([`FeaturedPropertiesSection.tsx`](src/component/home/FeaturedPropertiesSection.tsx)):** Displays 6 approved German rental listings in `€` with Quick Favorite toggle and Details navigation.
- **Structured German Portal Sections ([`Section.tsx`](src/component/Section.tsx)):** Category overview cards, Owner/Tenant start cards, Trust &amp; Certification badges, 3-column Guides &amp; Services links, Owner Portal mobile preview card, and 4-column German cities &amp; federal states directory.
- **Portfolio / Properties Search Page (`/properties`), How It Works (`/services`), and Insights &amp; Guides (`/blog`, `/blog/[id]`):** Multi-criteria filtering, price sorting (`price_asc`, `price_desc`, `newest`), and responsive card grids.

### C. Authentication &amp; Role-Based Access
- Powered by **BetterAuth** backed by **Neon PostgreSQL** ([`src/lib/auth.ts`](src/lib/auth.ts)).
- **Email &amp; Password Sign-In / Sign-Up** (`/auth/signin`, `/auth/signup`) + **Google OAuth** social login.
- **Role-Based Dashboards:** Automatically routes authenticated users (`Tenant`, `Owner`, `Admin`) to their respective workspace under `/dashboard`.
- **Admin Credentials:** `admin@gmail.com` / `admin@123` (seeded via [`backend/prisma/seed.ts`](backend/prisma/seed.ts)).

### D. Responsive Dashboard UX (`DashboardSidebar` + Full-Height Layout)
- **Full-Height Sidebar ([`DashboardSidebar.tsx`](src/component/dashboard/DashboardSidebar.tsx), [`dashboard/layout.tsx`](src/app/dashboard/layout.tsx)):** Spans flush top-to-bottom (`h-[calc(100dvh-69px)]`) with no empty bottom gaps or public footer clutter on dashboard routes.
- **Hamburger Menu + Desktop Collapse + Touch Slider:** Universal hamburger button toggles/hides the sidebar on desktop and slides open/closed on mobile, including **touch swipe gestures** (swipe right from left edge to slide open, swipe left to close).

### E. Role Workflows (Admin, Owner &amp; Tenant)
- **Admin Dashboard (`/dashboard/admin`):**
  - Revenue &amp; activity charts (`recharts`), platform KPIs, and **Owner Property Sale Leads** table (`NEW`, `CONTACTED`, `OFFER_SENT`, `ACQUIRED`, `ARCHIVED`).
  - **Card-Based Property Moderation (`/dashboard/admin/properties`):** Filterable `ALL | PENDING | APPROVED` property cards showing pending submissions first, with **Approve** (triggers direct owner confirmation mail + in-app notification) and **Delete** controls.
  - **Admin Bookings &amp; Users (`/dashboard/admin/bookings`, `/dashboard/admin/users`, `/dashboard/admin/transactions`):** Create/confirm appointments, filter bookings, inspect transactions, and update user roles.
- **Owner Dashboard (`/dashboard/owner`):**
  - Portfolio overview, analytics (`/dashboard/owner/analytics`), **Add Property Form** (`/dashboard/owner/property/add`), **My Properties**, **Bookings &amp; Appointments** (`/dashboard/owner/bookings` with `Create Appointment` &amp; `Confirm & Notify`), and **Transactions**.
- **Tenant Dashboard (`/dashboard/tenant`):**
  - Live appointment &amp; favorite overview, **My Bookings** (`/dashboard/tenant/my-bookings`), **Property Details &amp; Booking Modal** (`/dashboard/tenant/my-bookings/[id]`), **Saved Favorites**, **Reviews** (`/dashboard/tenant/review`), and **Profile** (`/dashboard/profile`).

### F. Real-Time Notifications &amp; Email Dispatch (`Nodemailer` + `Web3Forms`)
- **Navbar Notification Bell ([`NotificationBell.tsx`](src/component/NotificationBell.tsx)):** Live unread counter &amp; notifications next to Dashboard for Tenant bookings, Owner property submissions, Admin approvals, and Seller leads.
- **Email Confirmations ([`/api/notify-email`](src/app/api/notify-email/route.ts), [`/api/web3forms`](src/app/api/web3forms/route.ts), [`src/lib/web3forms.ts`](src/lib/web3forms.ts)):**
  - **Add Property:** Confirmation email sent to the submitter (`ownerEmail`) + Admin alert.
  - **Approve Property:** Confirmation email sent directly to `property.ownerEmail` when approved by Admin.
  - **Book / Confirm Appointment:** Confirmation email sent to the Tenant/booking user + notification sent to Owner &amp; Admin.

### G. Image Upload, Zod Validation, Global Error Handling &amp; Spinners
- **Image Upload (`/api/upload`):** Uploads to **ImgBB** when `IMGBB_API_KEY` is configured, with local `public/uploads/` fallback in dev and inline base64 data-URL fallback on read-only Vercel serverless filesystems.
- **End-to-End Zod Validation:**
  - Frontend schemas in [`src/lib/validations.ts`](src/lib/validations.ts) covering Auth, Owner Leads, Property Creation, Booking/Appointment Modals, Reviews, and Profiles.
  - Backend `validateBody` middleware in [`backend/src/validations/schemas.ts`](backend/src/validations/schemas.ts) returning structured `400 VALIDATION_ERROR` responses.
- **Dashboard Spinner &amp; Global Error Boundaries:**
  - Reusable [`DashboardSpinner.tsx`](src/component/dashboard/DashboardSpinner.tsx) and [`dashboard/loading.tsx`](src/app/dashboard/loading.tsx) across all dashboard pages and `<Suspense>` boundaries.
  - Frontend [`error.tsx`](src/app/error.tsx), [`dashboard/error.tsx`](src/app/dashboard/error.tsx), [`global-error.tsx`](src/app/global-error.tsx), and [`GlobalErrorListener.tsx`](src/component/GlobalErrorListener.tsx).
  - Backend global [`errorHandler.ts`](backend/src/middleware/errorHandler.ts) (`ApiError`, malformed JSON `400`, Prisma `P2025`/`P2002`/`P2003`, JWT `401`) and process guards in [`server.ts`](backend/src/server.ts).

---

## Backend API &amp; PostgreSQL Models (`backend/`)

Prisma schema ([`backend/prisma/schema.prisma`](backend/prisma/schema.prisma)) models: `User`, `Session`, `Account`, `Verification`, `Jwks`, `Property`, `Booking`, `Favorite`, `Review`, `Notification`, and `SellerLead`.

Key endpoints:
- `GET /health` — Database &amp; service health check
- `POST /jwt` — Issue backend JWT for authenticated sessions
- `GET /properties/public`, `GET /property/:id`, `POST /property`, `PUT /properties/:id`, `PATCH /properties/approve/:id`, `DELETE /properties/:id`
- `GET /leads`, `POST /leads`, `PATCH /leads/:id/status`
- `GET /bookings`, `GET /bookings/:email`, `GET /bookings/owner/:email`, `POST /bookings`, `PATCH /bookings/:id/pay`, `PATCH /bookings/:id/status`
- `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`
- `GET /reviews`, `POST /reviews`, `GET /favorites/:userId`, `POST /favorites`
- `GET /admin/stats`, `GET /admin/users`, `PATCH /admin/users/:id/role`

---

## Local Development Setup

```bash
# 1. Install frontend dependencies
npm install

# 2. Install backend dependencies & push/seed Neon PostgreSQL
npm --prefix backend install
npm run db:setup

# 3. Start backend (http://127.0.0.1:5000) and frontend (http://localhost:3000)
npm run backend:dev
npm run dev
```

### Environment Variables ([`.env.example`](.env.example))
- `DATABASE_URL` — Neon PostgreSQL connection string
- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_BETTER_AUTH_URL`
- `NEXT_PUBLIC_BASE_URL` — Backend API URL (`http://127.0.0.1:5000` locally or `https://huurbaken-api.vercel.app`)
- `GOOGLE_CLIENT_ID` &amp; `GOOGLE_CLIENT_SECRET` — Google OAuth sign-in/sign-up
- `SMTP_USER` &amp; `SMTP_PASS` — Gmail address + Google App Password for direct user email delivery
- `WEB3FORMS_ACCESS_KEY` / `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` — Optional Web3Forms notifications
- `IMGBB_API_KEY` / `NEXT_PUBLIC_IMGBB_API_KEY` — Optional ImgBB cloud image hosting
- `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Optional Stripe Checkout payments
