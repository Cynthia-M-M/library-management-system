# Library Management System

A full-stack library management system with book catalog search, genre categorization, user roles, patron reviews, and secure JWT authentication. Built with **NestJS**, **Prisma ORM**, and **PostgreSQL**.

---

## Schema Decisions

**Why Books Reference Genres via Foreign Keys (Instead of Embedding)**
PostgreSQL is a relational database. Unlike a NoSQL document store (like MongoDB) where we might embed genre strings or nested objects directly inside a Book document, relational databases rely on **foreign keys (`genreId`)** linking the `Book` table to a separate `Genre` table.

- **Normalization**: If a genre's title, description, or slug updates, it is modified in a single row in the `Genre` table, and all referencing books instantly reflect the change without data anomalies.
- **Referential Integrity**: PostgreSQL foreign keys guarantee that no book can reference a non-existent genre (`ON DELETE RESTRICT` or cascade guarantees).
- **Indexing & Filtering Efficiency**: Indexing an integer foreign key (`genreId`) is substantially faster and uses far less memory than indexing repetitive strings.

**Reflections on Prisma vs. Document Databases (Stretch)**
Modeling with Prisma and PostgreSQL feels significantly more structured and rigid upfront compared to document-based stores. In a document store, you can freely push varying schemas into collections without migrations. 

However, this upfront schema rigor pays immense dividends in a production TypeScript application:
1. **Single Source of Truth**: The `schema.prisma` file defines the database tables, the relations, and the generated TypeScript types simultaneously.
2. **Compile-Time Safety**: When you query `prisma.book.findMany({ include: { genre: true } })`, TypeScript statically infers the exact returned payload shape with complete IDE autocompletion. Drift between the database and application code is virtually eliminated.
3. **Safe Iterations via Migrations**: `npx prisma migrate dev` creates declarative, version-controlled SQL migration files that make schema evolution reproducible across all team members and deployment pipelines.

---

## 📁 Repository Structure

```
library-management-system/
├── api/
│   ├── nest-cli.json             # NestJS CLI configuration
│   ├── tsconfig.json             # TypeScript compiler settings
│   ├── package.json              # API dependencies and scripts
│   ├── .env.example              # PostgreSQL & JWT environment variable template
│   ├── prisma/
│   │   ├── schema.prisma         # Models: User, Role, Genre, Book, Review (Stretch)
│   │   └── seed.ts               # Seed script (4 genres, 15 books, librarian & patron accounts)
│   └── src/
│       ├── main.ts               # Entrypoint (CORS & ValidationPipe with whitelist: true)
│       ├── app.module.ts         # Root module (Throttler, Prisma, Auth, Genres, Books, Users)
│       ├── prisma/
│       │   ├── prisma.service.ts # Injectable PrismaClient wrapper with OnModuleInit
│       │   └── prisma.module.ts  # @Global() module exporting PrismaService
│       ├── auth/
│       │   ├── auth.controller.ts # POST /auth/register, POST /auth/login (rate-limited)
│       │   ├── auth.service.ts    # Bcrypt password hashing & JWT token issuance
│       │   ├── auth.module.ts     # Configures Passport & JwtModule
│       │   ├── jwt.strategy.ts    # Passport JWT strategy verifying Bearer tokens
│       │   ├── jwt-auth.guard.ts  # JwtAuthGuard extending AuthGuard('jwt')
│       │   ├── roles.decorator.ts # @Roles() metadata decorator
│       │   ├── roles.guard.ts     # RolesGuard checking req.user.role via Reflector
│       │   └── dto/               # RegisterDto and LoginDto with class-validator
│       ├── genres/
│       │   ├── genres.controller.ts # Full CRUD: GET public, POST/PATCH/DELETE librarian-guarded
│       │   ├── genres.service.ts    # CRUD operations with relational integrity checks
│       │   ├── genres.module.ts     # Module declaration
│       │   └── dto/                 # CreateGenreDto and UpdateGenreDto
│       ├── books/
│       │   ├── books.controller.ts  # GET query-filtered & paginated; POST/PATCH/DELETE guarded
│       │   ├── books.service.ts     # Multi-field search, genre filtering & skip/take pagination
│       │   ├── books.module.ts      # Module declaration
│       │   └── dto/                 # CreateBookDto and UpdateBookDto with validation
│       └── users/
│           ├── users.controller.ts  # GET /users/profile using @Req() (Stretch Goal)
│           ├── users.service.ts     # User profile and review retrieval
│           └── users.module.ts      # Module declaration
├── client/
│   ├── .env                      # Vite API environment configuration
│   ├── .env.example              # Vite API template
│   ├── src/
│   │   ├── components/           # Navbar, ProtectedRoute, SearchBar, BookGrid, BookCard
│   │   ├── context/              # AuthContext, ReadingListContext (reducer + localStorage)
│   │   ├── pages/                # HomePage, BookDetail, LoginPage, RegisterPage, ReadingListPage, SpaceBookingPage
│   │   ├── App.jsx               # Client-side routes wrapped in Auth & ReadingList providers
│   │   └── main.jsx              # React entry point wrapped in BrowserRouter
│   └── package.json              # Client dependencies and Vite scripts
├── docs/
│   └── postman_collection.json   # Full Postman Collection testing all Weeks 1–4 endpoints
└── README.md                     # Documentation, schema reflections, and setup guide
```

---

## 🚀 Setup & Execution Guide

### 1. Install Dependencies
```bash
cd api
npm install
```

### 2. Start PostgreSQL and Configure Environment Variables
Copy `.env.example` to `.env` inside the `api` folder:
```bash
cp .env.example .env
```
For local development, start the included PostgreSQL container from the repository root before starting the API:
```bash
docker compose up -d postgres
```
The example database URL matches this local container. The credentials in `compose.yaml` are for local development only; replace them and the URL when using a hosted database.

For a hosted database, update `DATABASE_URL` and set `JWT_SECRET` to a securely generated secret:
```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
JWT_SECRET="replace-with-a-secure-random-secret"
PORT=3000
```

### 3. Run Prisma Migrations
Apply the committed schema migrations and generate the Prisma Client:
```bash
npx prisma migrate deploy
npx prisma generate
```
If the database already contains the Week 2 tables but has no Prisma migration history, verify that it matches the initial schema, baseline the initial migration once with `npx prisma migrate resolve --applied 20261030000000_init`, then run `npx prisma migrate deploy` to add booking tables.

### 4. Seed the Database
Populate your database with 4 genres, 15 books across those genres, and pre-configured accounts:
```bash
npx prisma db seed
```
- **Librarian Account:** `librarian@library.com` / `password123` (`role: LIBRARIAN`)
- **Patron Account:** `patron@example.com` / `password123` (`role: PATRON`)

### 5. Start the NestJS API
```bash
npm run start:dev
```
The server will start on `http://localhost:3000`.

### 6. Start the React Client
In another terminal:
```bash
cd client
npm install
```
Copy `.env.example` to `.env` in the `client` folder and set `VITE_API_URL` to the NestJS API URL (by default, `http://localhost:3000`), then start Vite:
```bash
npm run dev
```
Open the local URL printed by Vite. The catalog supports debounced title/author search, genre filtering, and sorting by title or author. The book detail page displays the available catalog fields, including genre, ISBN, copy availability, and reviews.

The API paginates `GET /books` and returns `{ data, meta }`; the client requests up to 100 books and reads the `data` array. The backend does not currently implement sorting, so the client applies the selected sort order to the fetched results.

### Week 4: Reading List, Authentication, and Space Booking
The client includes a reducer-backed reading list that persists guest lists in local storage and merges them into a per-user local list after login. Login and registration use `POST /auth/login` and `POST /auth/register`; the returned access token is stored locally and sent as a bearer token on API requests. The `/booking` page is protected and provides a controlled study-space/date/time form.

The API lists study spaces at `GET /bookings/spaces`, accepts authenticated reservations at `POST /bookings`, and lists the current user's reservations at `GET /bookings/mine`. Reservations reject invalid time ranges and overlapping bookings for the same space. The database migration creates three default study spaces.

---

## 🔌 API Endpoints Summary

### Borrow Requests (Week 5)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/borrow-requests` | **Authenticated** | Creates a new borrow request using the embed-a-snapshot pattern |
| `GET` | `/borrow-requests/mine` | **Authenticated** | Returns authenticated patron's borrow requests |
| `GET` | `/admin/borrow-requests` | **Librarian** | Lists all borrow requests across the entire library |
| `PATCH` | `/borrow-requests/:id` | **Librarian** | Updates request status; automatically calculates overdue fines when RETURNED |

### Bookings (Weeks 4 & 5)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/bookings/spaces` | Public | Lists available study spaces |
| `POST` | `/bookings` | **Authenticated** | Creates a reservation; rejects overlapping reservations via Prisma conflict check |
| `GET` | `/bookings/mine` | **Authenticated** | Lists the current user's reservations |
| `GET` | `/admin/bookings` | **Librarian** | Lists all study space reservations across all users |

### Authentication (`/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Registers a new user (`email`, `password`, optional `role`) |
| `POST` | `/auth/login` | Public (Throttled) | Validates credentials and returns JWT `accessToken` |

### Genres (`/genres`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/genres` | Public | Returns all genres with book count |
| `GET` | `/genres/:id` | Public | Returns genre details and its books |
| `POST` | `/genres` | **Librarian** | Creates a new genre with validated slug |
| `PATCH` | `/genres/:id` | **Librarian** | Updates an existing genre |
| `DELETE` | `/genres/:id` | **Librarian** | Deletes a genre (if no books attached) |

### Books (`/books`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/books` | Public | Search (`?search=Hobbit`), filter (`?genreId=1`), paginate (`?page=1&limit=10`) |
| `GET` | `/books/:id` | Public | Returns book details with genre and reviews |
| `POST` | `/books` | **Librarian** | Creates a new book (DTO validated) |
| `PATCH` | `/books/:id` | **Librarian** | Updates book fields (DTO validated) |
| `DELETE` | `/books/:id` | **Librarian** | Deletes a book |

### Users Profile (`/users`) — Stretch Goal
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/users/profile` | **Authenticated** | Returns authenticated user's profile and reviews via `@Req()` |

---

## 🧪 Postman Collection
The complete test suite collection is located at [`docs/postman_collection.json`](file:///c:/Users/user/Documents/Full%20Stack%20Engineering/library-management-system/docs/postman_collection.json). Import it into Postman to run tests against all endpoints with automated Bearer token capture.
