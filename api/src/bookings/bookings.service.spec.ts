import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  let service: BookingsService;
  let prisma: {
    space: { findUnique: jest.Mock; findMany: jest.Mock; upsert: jest.Mock };
    booking: { findMany: jest.Mock; create: jest.Mock };
  };

  const futureDate = '2099-12-20';

  beforeEach(() => {
    prisma = {
      space: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        upsert: jest.fn(),
      },
      booking: {
        findMany: jest.fn(),
        create: jest.fn(),
      },
    };
    service = new BookingsService(prisma as any);
  });

  it('rejects when endTime is not later than startTime', async () => {
    await expect(
      service.create(1, {
        spaceId: 1,
        date: futureDate,
        startTime: '14:00',
        endTime: '12:00',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects bookings in the past', async () => {
    await expect(
      service.create(1, {
        spaceId: 1,
        date: '2020-01-01',
        startTime: '10:00',
        endTime: '11:00',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when space does not exist', async () => {
    prisma.space.findUnique.mockResolvedValue(null);

    await expect(
      service.create(1, {
        spaceId: 99,
        date: futureDate,
        startTime: '10:00',
        endTime: '11:00',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws ConflictException when an overlapping CONFIRMED booking exists', async () => {
    prisma.space.findUnique.mockResolvedValue({ id: 1, name: 'Room A', capacity: 2 });
    prisma.booking.findMany.mockResolvedValue([
      { id: 10, startTime: '09:30', endTime: '11:30' },
    ]);

    await expect(
      service.create(1, {
        spaceId: 1,
        date: futureDate,
        startTime: '10:00',
        endTime: '12:00',
      }),
    ).rejects.toThrow(ConflictException);

    expect(prisma.booking.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          spaceId: 1,
          status: BookingStatus.CONFIRMED,
        }),
      }),
    );
    expect(prisma.booking.create).not.toHaveBeenCalled();
  });

  it('creates a CONFIRMED booking when existing bookings do not overlap', async () => {
    prisma.space.findUnique.mockResolvedValue({ id: 1, name: 'Room A', capacity: 2 });
    prisma.booking.findMany.mockResolvedValue([
      { id: 10, startTime: '08:00', endTime: '10:00' },
    ]);
    prisma.booking.create.mockResolvedValue({
      id: 11,
      userId: 1,
      spaceId: 1,
      startTime: '10:00',
      endTime: '12:00',
      status: BookingStatus.CONFIRMED,
    });

    const result = await service.create(1, {
      spaceId: 1,
      date: futureDate,
      startTime: '10:00',
      endTime: '12:00',
    });

    expect(result.status).toBe(BookingStatus.CONFIRMED);
    expect(prisma.booking.create).toHaveBeenCalled();
  });
});
