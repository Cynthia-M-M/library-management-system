import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

const DEFAULT_SPACES = [
  { name: 'Quiet Study Room', description: 'Room A', capacity: 2 },
  { name: 'Group Study Room', description: 'Room B', capacity: 6 },
  { name: 'Window Desk', description: 'Reading hall', capacity: 1 },
];

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async findSpaces() {
    const spaces = await this.prisma.space.findMany({ orderBy: { id: 'asc' } });

    if (spaces.length) {
      return spaces;
    }

    return Promise.all(
      DEFAULT_SPACES.map((space) =>
        this.prisma.space.upsert({
          where: { name: space.name },
          update: {},
          create: space,
        }),
      ),
    );
  }

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException('End time must be later than start time');
    }

    const bookingDate = new Date(`${dto.date}T00:00:00.000Z`);
    if (Number.isNaN(bookingDate.getTime()) || bookingDate.toISOString().slice(0, 10) !== dto.date) {
      throw new BadRequestException('Booking date must be a valid calendar date');
    }
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (bookingDate < today) {
      throw new BadRequestException('Booking date cannot be in the past');
    }

    const space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } });
    if (!space) {
      throw new NotFoundException(`Study space with ID ${dto.spaceId} was not found`);
    }

    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          const sameDayBookings = await transaction.booking.findMany({
            where: { spaceId: dto.spaceId, date: bookingDate },
            select: { startTime: true, endTime: true },
          });
          const hasConflict = sameDayBookings.some(
            (booking) => dto.startTime < booking.endTime && dto.endTime > booking.startTime,
          );

          if (hasConflict) {
            throw new ConflictException(
              'This study space is already booked for part of that time',
            );
          }

          return transaction.booking.create({
            data: {
              userId,
              spaceId: dto.spaceId,
              date: bookingDate,
              startTime: dto.startTime,
              endTime: dto.endTime,
            },
            include: { space: true },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException(
          'This study space was booked by someone else. Please choose another time.',
        );
      }

      throw error;
    }
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }
}
