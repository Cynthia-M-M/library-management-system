import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { BookingStatus, BorrowStatus, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as classValidator from 'class-validator';
import * as classTransformer from 'class-transformer';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Library Management System API (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let patronToken: string;
  let librarianToken: string;

  const mockBookings: Array<{
    id: number;
    userId: number;
    spaceId: number;
    date: Date;
    startTime: string;
    endTime: string;
    status: BookingStatus;
    createdAt: Date;
    space: { id: number; name: string; description: string; capacity: number };
    user: { id: number; email: string; role: Role };
  }> = [];

  const mockBorrowRequests: Array<{
    id: number;
    userId: number;
    bookId: number;
    bookTitle: string;
    bookAuthor: string;
    status: BorrowStatus;
    requestDate: Date;
    dueDate: Date;
    returnDate: Date | null;
    fineAmount: number;
  }> = [];

  const mockBooks = [
    {
      id: 1,
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      isbn: '9780547928227',
      totalCopies: 5,
      availableCopies: 5,
      genreId: 1,
      genre: { id: 1, name: 'Fantasy', slug: 'fantasy' },
      reviews: [],
    },
  ];

  const mockPrisma = {
    $connect: jest.fn(),
    $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
    user: {
      findUnique: jest.fn(async ({ where }) => {
        if (where.email === 'patron@example.com') {
          return {
            id: 1,
            email: 'patron@example.com',
            password: await bcrypt.hash('password123', 4),
            role: Role.PATRON,
          };
        }
        return null;
      }),
      create: jest.fn(async ({ data }) => ({
        id: 99,
        email: data.email,
        role: data.role,
      })),
    },
    book: {
      count: jest.fn(async () => mockBooks.length),
      findMany: jest.fn(async () => mockBooks),
      findUnique: jest.fn(async ({ where }) =>
        mockBooks.find((b) => b.id === where.id) || null,
      ),
      update: jest.fn(async ({ where, data }) => {
        const book = mockBooks.find((b) => b.id === where.id);
        if (book && data.availableCopies?.increment) {
          book.availableCopies += data.availableCopies.increment;
        }
        return book;
      }),
    },
    space: {
      findMany: jest.fn(async () => [
        { id: 1, name: 'Quiet Study Room', description: 'Room A', capacity: 2 },
      ]),
      findUnique: jest.fn(async ({ where }) =>
        where.id === 1
          ? { id: 1, name: 'Quiet Study Room', description: 'Room A', capacity: 2 }
          : null,
      ),
    },
    booking: {
      findMany: jest.fn(async ({ where }) => {
        if (!where) {
          return mockBookings;
        }
        return mockBookings.filter(
          (b) =>
            (!where.spaceId || b.spaceId === where.spaceId) &&
            (!where.status || b.status === where.status) &&
            (!where.userId || b.userId === where.userId),
        );
      }),
      create: jest.fn(async ({ data }) => {
        const created = {
          id: mockBookings.length + 1,
          ...data,
          createdAt: new Date(),
          space: { id: 1, name: 'Quiet Study Room', description: 'Room A', capacity: 2 },
          user: { id: data.userId, email: 'patron@example.com', role: Role.PATRON },
        };
        mockBookings.push(created);
        return created;
      }),
    },
    borrowRequest: {
      create: jest.fn(async ({ data }) => {
        const created = { id: mockBorrowRequests.length + 1, ...data };
        mockBorrowRequests.push(created);
        return created;
      }),
      findMany: jest.fn(async () => mockBorrowRequests),
      findUnique: jest.fn(async ({ where }) => {
        const found = mockBorrowRequests.find((r) => r.id === where.id);
        return found ? { ...found, book: mockBooks[0] } : null;
      }),
      update: jest.fn(async ({ where, data }) => {
        const found = mockBorrowRequests.find((r) => r.id === where.id);
        Object.assign(found, data);
        return found;
      }),
    },
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'e2e-test-secret-only';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        validatorPackage: classValidator as any,
        transformerPackage: classTransformer as any,
      }),
    );
    await app.init();

    jwtService = moduleFixture.get(JwtService);
    patronToken = jwtService.sign({
      sub: 1,
      email: 'patron@example.com',
      role: Role.PATRON,
    });
    librarianToken = jwtService.sign({
      sub: 2,
      email: 'librarian@library.com',
      role: Role.LIBRARIAN,
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health returns ok and database status', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /books returns paginated books', async () => {
    const res = await request(app.getHttpServer()).get('/books').expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('The Hobbit');
  });

  it('POST /books rejects PATRON with 403 Forbidden', async () => {
    await request(app.getHttpServer())
      .post('/books')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({
        title: 'Unauthorized Book',
        author: 'Nobody',
        isbn: '1234567890',
        totalCopies: 1,
        genreId: 1,
      })
      .expect(403);
  });

  it('POST /bookings creates a slot and rejects overlapping slots with 409 Conflict', async () => {
    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({
        spaceId: 1,
        date: '2099-12-25',
        startTime: '10:00',
        endTime: '12:00',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({
        spaceId: 1,
        date: '2099-12-25',
        startTime: '11:00',
        endTime: '13:00',
      })
      .expect(409);
  });

  it('GET /admin/bookings restricts access to LIBRARIAN only', async () => {
    await request(app.getHttpServer())
      .get('/admin/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .expect(403);

    const res = await request(app.getHttpServer())
      .get('/admin/bookings')
      .set('Authorization', `Bearer ${librarianToken}`)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
  });

  it('POST /borrow-requests and PATCH /borrow-requests/:id enforce librarian return flow', async () => {
    const created = await request(app.getHttpServer())
      .post('/borrow-requests')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ bookId: 1 })
      .expect(201);

    expect(created.body.bookTitle).toBe('The Hobbit');

    await request(app.getHttpServer())
      .patch(`/borrow-requests/${created.body.id}`)
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ status: 'RETURNED' })
      .expect(403);

    const returned = await request(app.getHttpServer())
      .patch(`/borrow-requests/${created.body.id}`)
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ status: 'RETURNED' })
      .expect(200);

    expect(returned.body.status).toBe('RETURNED');
    expect(returned.body.fineAmount).toBe(0);
  });
});
