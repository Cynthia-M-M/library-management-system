# Contributions Log — Library Management System

This file records verified individual contributions made to the `library-management-system` repository across Weeks 1–5 and Week 6 preparation.

---

## Cynthia M. M. (`@Cynthia-M-M`)
**Role:** Full-Stack Developer (PLP Full-Stack Development with React & NestJS Programme)

### Week 1 — Data Layer & Prisma Modeling
- Designed the relational PostgreSQL schema in `api/prisma/schema.prisma` (`Role` enum, `User`, `Genre`, `Book` with `genreId` foreign key, and stretch `Review` model).
- Implemented `PrismaService` (`OnModuleInit` with `$connect()`) and global `PrismaModule`.
- Wrote the Prisma seed script (`api/prisma/seed.ts`) populating 4 genres, 15 books, sample review, and bcrypt-hashed librarian/patron accounts.
- Documented relational modeling trade-offs in `README.md` (`Schema Decisions`).

### Week 2 — Backend REST API, Validation, Authentication & Role Guards
- Implemented `BooksModule` and `GenresModule` with full CRUD controllers, services, DTO validation (`class-validator`), search (`title`/`author`), genre filtering, and pagination (`page`/`limit`).
- Built `AuthModule` with `POST /auth/register`, rate-limited `POST /auth/login` (`@nestjs/throttler`), `bcrypt` password hashing, and JWT issuance.
- Implemented `JwtStrategy`, `JwtAuthGuard`, `@Roles()` decorator, `RolesGuard`, and stretch `GET /users/profile` endpoint.
- Configured global `ValidationPipe({ whitelist: true })` and CORS in `api/src/main.ts`, plus `docs/postman_collection.json`.

### Week 3 — React Catalog, Routing & Search
- Scaffolded React + Vite + Tailwind CSS client wrapped in `<BrowserRouter>` (`client/src/main.jsx`).
- Built `HomePage`, `BookDetail`, `BookGrid`, `BookCard`, and 400ms debounced `SearchBar`, plus title/author sorting and skeleton loading states.
- Created Axios client wrapper (`client/src/api.js`) with error extraction and Bearer token injection.

### Week 4 — Reading List State, Auth Flow & Space Booking UI
- Built `ReadingListContext` using `useReducer` (`ADD_BOOK`, `REMOVE_BOOK`, `CLEAR_LIST`, `REPLACE_LIST`) with `localStorage` persistence and guest-to-user merge on login.
- Built `AuthContext`, `LoginPage`, `RegisterPage`, `ProtectedRoute`, `Navbar` (live reading-list count badge), `ReadingListPage`, and `SpaceBookingPage`.
- Added initial `Space` and `Booking` schema models and `BookingsModule`.

### Week 5 — Borrow Requests, Fine Calculation, Conflict Checks & Admin UI
- Extended Prisma schema with `BorrowStatus`, `BookingStatus`, and `BorrowRequest` (embed-a-snapshot pattern for `bookTitle` and `bookAuthor`).
- Implemented pure `calculateFine(dueDate, returnDate, ratePerDay)` function and Jest unit tests (`api/src/borrow-requests/fine-calculator.spec.ts`).
- Built `BorrowRequestsModule` (`POST /borrow-requests`, librarian-guarded `PATCH /borrow-requests/:id` with server-side fine calculation and copy availability updates, and `GET /admin/borrow-requests`).
- Built `GET /admin/bookings` and React librarian admin pages (`AdminBorrowRequestsPage.jsx`, `AdminBookingsPage.jsx`).

### Week 1–5 Audit, Hardening & Week 6 Preparation (with AI Engineering Mentorship)
- Added numeric minutes-since-midnight booking overlap helper (`api/src/bookings/time-utils.ts`) and unit tests.
- Hardened JWT secret configuration (`JwtModule.registerAsync`, `dotenv` loading, removed hardcoded fallback secrets) and added `GET /health`.
- Extracted `useBooks` custom hook in `client/src/hooks/useBooks.js`, wired `Request borrow` from `ReadingListPage.jsx`, and resolved frontend lint warnings.
- Expanded backend unit tests (`24` passing) and Supertest e2e tests (`6` passing), plus `DEPLOYMENT.md` and `docs/postman_environment.json`.
