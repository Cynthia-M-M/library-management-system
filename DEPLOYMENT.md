# Deployment Guide — Library Management System

This guide documents the production deployment architecture, required environment configuration, and build/migration workflow for the **Library Management System** (`api/` on Render or Railway, `client/` on Vercel or Netlify, and managed PostgreSQL).

> **Important:** Production deployment is prepared and verified via production builds locally. Do not run `npx prisma migrate reset` against a production database—always use `npx prisma migrate deploy`.

---

## 1. Architecture Overview

| Layer | Directory | Target Platform | Build Command | Start / Output |
| :--- | :--- | :--- | :--- | :--- |
| **PostgreSQL Database** | `api/prisma/` | Render Postgres / Neon / Supabase | — | Managed PostgreSQL 16+ |
| **Backend API (NestJS)** | `library-management-system/api` | Render Web Service or Railway | `npm install && npx prisma generate && npm run build` | `npx prisma migrate deploy && npm run start:prod` |
| **Frontend UI (React + Vite)** | `library-management-system/client` | Vercel or Netlify | `npm install && npm run build` | `dist/` |

---

## 2. Step-by-Step Backend Deployment (`api/`)

### A. Provision PostgreSQL
1. Create a PostgreSQL database on Render, Neon, or Railway.
2. Copy the connection string (`DATABASE_URL`). Never commit it to Git.

### B. Configure Backend Environment Variables
Set the following environment variables in your hosting provider's dashboard (do **not** upload `.env`):

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public&sslmode=require"
JWT_SECRET="generate-a-long-random-64-char-secret"
PORT=3000
FRONTEND_URL="https://your-frontend-domain.vercel.app"
```

> **Note:** `AuthModule` and `JwtStrategy` require `JWT_SECRET` at startup and fail fast if it is missing.

### C. Build and Start Commands (Root Directory: `api`)
- **Build Command:**
  ```bash
  npm install && npx prisma generate && npm run build
  ```
- **Start Command:**
  ```bash
  npx prisma migrate deploy && node dist/main.js
  ```
- **Health Check Path:** `/health` (returns `{ "status": "ok", "database": "connected" }`).

### D. Optional Initial Seeding
If deploying a fresh demo database and you want initial genres, 15 books, spaces, and demo accounts:
```bash
npx prisma db seed
```
*(After seeding a demo environment, change default seeded passwords immediately if publicly exposed.)*

---

## 3. Step-by-Step Frontend Deployment (`client/`)

### A. Configure Frontend Environment Variables
Set the following build-time environment variable in Vercel or Netlify:

```env
VITE_API_URL="https://your-backend-service.onrender.com"
```

> **Security Note:** All `VITE_` variables are embedded into client-side JavaScript and are publicly visible in the browser. Only place public API URLs here—never put database credentials or JWT secrets in `client/.env`.

### B. Build Settings (Root Directory: `client`)
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

### C. SPA Routing Rewrite (React Router)
Because `client/` uses `BrowserRouter` for dynamic routes like `/books/:id`, `/booking`, and `/admin/borrow-requests`, configure a Single-Page Application fallback rewrite so direct refreshes do not return `404`:
- **Vercel (`client/vercel.json`):** Rewrite all routes `/(.*)` to `/index.html`.
- **Netlify (`client/public/_redirects`):** `/* /index.html 200`.

---

## 4. Issues Identified & Resolved During Audit

1. **Workspace Hoisting of `class-validator`:**
   - *Symptom:* `ValidationPipe` threw `The "class-validator" package is missing` at runtime when `@nestjs/common` was hoisted to the monorepo root `node_modules/` while `class-validator` resided in `api/node_modules/`.
   - *Resolution:* Explicitly passed `validatorPackage` and `transformerPackage` into `ValidationPipe` in `api/src/main.ts` so validation works reliably whether deployed standalone from `api/` or run from the monorepo root.
2. **Runtime `.env` Loading & JWT Secret Hardening:**
   - *Symptom:* `JWT_SECRET` fell back to a hardcoded string if `dotenv` was not loaded prior to module initialization.
   - *Resolution:* Added `dotenv` to `api/package.json`, imported `dotenv/config` at the top of `api/src/main.ts`, switched `JwtModule` to `registerAsync`, and removed hardcoded fallback secrets.
3. **Reseeding Foreign-Key Ordering:**
   - *Symptom:* `api/prisma/seed.ts` deleted `Book` and `User` rows before `BorrowRequest` and `Booking`, which would trigger foreign-key errors after Week 5 data existed.
   - *Resolution:* Updated cleanup order in `seed.ts` to clear `borrowRequest`, `booking`, and `review` before `book`, `genre`, `space`, and `user`.
