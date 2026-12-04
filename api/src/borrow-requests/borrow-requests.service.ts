import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a new borrow request for a patron.
   * Uses the "embed-a-snapshot" pattern by copying bookTitle and bookAuthor
   * at request time so history remains immutable.
   */
  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${dto.bookId} not found`);
    }

    if (book.availableCopies <= 0) {
      throw new BadRequestException(`No copies of "${book.title}" are currently available`);
    }

    // Default due date: 14 days from now if not explicitly passed
    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: dto.bookId,
        bookTitle: book.title,
        bookAuthor: book.author,
        status: BorrowStatus.REQUESTED,
        requestDate: new Date(),
        dueDate,
        fineAmount: 0,
      },
      include: {
        book: true,
        user: {
          select: { id: true, email: true, role: true },
        },
      },
    });
  }

  /**
   * Updates borrow request status (Librarian only).
   * Automatically calculates overdue fine when marked as RETURNED.
   * Never trusts client-provided fine amounts.
   */
  async update(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: { book: true },
    });

    if (!existing) {
      throw new NotFoundException(`Borrow request with ID ${id} not found`);
    }

    const updateData: Prisma.BorrowRequestUpdateInput = {
      status: dto.status,
    };

    if (dto.dueDate) {
      updateData.dueDate = new Date(dto.dueDate);
    }

    // Server-side authoritative fine calculation on book return
    if (dto.status === BorrowStatus.RETURNED) {
      const returnDate = new Date();
      updateData.returnDate = returnDate;

      // Base fine calculation on the server's stored dueDate
      if (existing.dueDate) {
        updateData.fineAmount = calculateFine(existing.dueDate, returnDate, 10);
      } else {
        updateData.fineAmount = 0;
      }

      // If the book was active borrowed, restore copy count
      if (existing.status === BorrowStatus.BORROWED) {
        await this.prisma.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }
    } else if (dto.status === BorrowStatus.BORROWED && existing.status !== BorrowStatus.BORROWED) {
      // Decrement copy count when transitioning to BORROWED
      if (existing.book.availableCopies > 0) {
        await this.prisma.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: { decrement: 1 } },
        });
      }
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: updateData,
      include: {
        book: true,
        user: {
          select: { id: true, email: true, role: true },
        },
      },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        book: true,
        user: {
          select: { id: true, email: true, role: true },
        },
      },
      orderBy: { requestDate: 'desc' },
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: true,
      },
      orderBy: { requestDate: 'desc' },
    });
  }

  async findOne(id: number) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: {
        book: true,
        user: {
          select: { id: true, email: true, role: true },
        },
      },
    });

    if (!request) {
      throw new NotFoundException(`Borrow request with ID ${id} not found`);
    }

    return request;
  }
}

