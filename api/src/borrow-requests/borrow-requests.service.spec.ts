import { BadRequestException, NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { BorrowRequestsService } from './borrow-requests.service';

describe('BorrowRequestsService', () => {
  let service: BorrowRequestsService;
  let prisma: {
    book: { findUnique: jest.Mock; update: jest.Mock };
    borrowRequest: {
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      findMany: jest.Mock;
    };
  };

  beforeEach(() => {
    prisma = {
      book: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      borrowRequest: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
      },
    };
    service = new BorrowRequestsService(prisma as any);
  });

  it('creates a borrow request using the embed-a-snapshot pattern', async () => {
    prisma.book.findUnique.mockResolvedValue({
      id: 1,
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      availableCopies: 3,
    });
    prisma.borrowRequest.create.mockImplementation(async ({ data }) => ({
      id: 1,
      ...data,
    }));

    const result = await service.create(42, { bookId: 1 });

    expect(result.bookTitle).toBe('The Hobbit');
    expect(result.bookAuthor).toBe('J.R.R. Tolkien');
    expect(result.status).toBe(BorrowStatus.REQUESTED);
    expect(result.fineAmount).toBe(0);
  });

  it('rejects borrow request when no copies are available', async () => {
    prisma.book.findUnique.mockResolvedValue({
      id: 1,
      title: 'Rare Book',
      author: 'Author',
      availableCopies: 0,
    });

    await expect(service.create(42, { bookId: 1 })).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when updating a nonexistent borrow request', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue(null);

    await expect(
      service.update(999, { status: BorrowStatus.APPROVED }),
    ).rejects.toThrow(NotFoundException);
  });

  it('computes overdue fine server-side and restores book availability on RETURNED', async () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);

    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 5,
      bookId: 1,
      status: BorrowStatus.BORROWED,
      dueDate: threeDaysAgo,
      book: { id: 1, availableCopies: 1 },
    });
    prisma.book.update.mockResolvedValue({});
    prisma.borrowRequest.update.mockImplementation(async ({ data }) => ({
      id: 5,
      ...data,
    }));

    const updated = await service.update(5, { status: BorrowStatus.RETURNED });

    expect(updated.status).toBe(BorrowStatus.RETURNED);
    expect(updated.fineAmount).toBeGreaterThanOrEqual(30);
    expect(prisma.book.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { availableCopies: { increment: 1 } },
    });
  });
});
