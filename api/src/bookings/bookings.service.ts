import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { hasTimeOverlap, parseTimeToMinutes } from './time-utils';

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
    const newStartMinutes = parseTimeToMinutes(dto.startTime);
    const newEndMinutes = parseTimeToMinutes(dto.endTime);

    if (newEndMinutes <= newStartMinutes) {
      throw new BadRequestException('End time must be later than start time');
    }

    const bookingDate = new Date(`${dto.date}T00:00:00.000Z`);
    if (
      Number.isNaN(bookingDate.getTime()) ||
      bookingDate.toISOString().slice(0, 10) !== dto.date
    ) {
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

    // Fetch only CONFIRMED bookings for the target space and date, then compare numeric minutes
    const existingBookings = await this.prisma.booking.findMany({
      where: {
        spaceId: dto.spaceId,
        date: bookingDate,
        status: BookingStatus.CONFIRMED,
      },
      select: { id: true, startTime: true, endTime: true },
    });

    const conflict = existingBookings.find((existing) =>
      hasTimeOverlap(existing.startTime, existing.endTime, dto.startTime, dto.endTime),
    );

    if (conflict) {
      throw new ConflictException('This space is already booked for that time');
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: bookingDate,
        startTime: dto.startTime,
        endTime: dto.endTime,
        status: BookingStatus.CONFIRMED,
      },
      include: {
        space: true,
        user: {
          select: { id: true, email: true, role: true },
        },
      },
    });
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: {
          select: { id: true, email: true, role: true },
        },
      },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
    });
  }
}
