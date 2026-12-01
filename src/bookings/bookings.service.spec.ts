import { ConflictException } from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';

describe('BookingsService.create', () => {
  const requestedDate = new Date();
  requestedDate.setUTCDate(requestedDate.getUTCDate() + 3);
  const dto = {
    spaceId: 12,
    date: requestedDate.toISOString().slice(0, 10),
    startTime: '10:00',
    endTime: '11:00',
  };

  function setup(overlappingBooking: { id: number } | null) {
    const tx = {
      space: { findUnique: vi.fn().mockResolvedValue({ id: dto.spaceId }) },
      booking: {
        findFirst: vi.fn().mockResolvedValue(overlappingBooking),
        create: vi.fn().mockResolvedValue({ id: 21, status: BookingStatus.PENDING }),
      },
    };
    const prisma = {
      $transaction: vi.fn((callback: (transaction: typeof tx) => unknown) =>
        callback(tx),
      ),
    };
    const service = new BookingsService(prisma as unknown as PrismaService);
    return { service, tx };
  }

  it('creates a booking when the overlap query finds no active reservation', async () => {
    const { service, tx } = setup(null);

    await expect(service.create(7, dto)).resolves.toEqual({
      id: 21,
      status: BookingStatus.PENDING,
    });
    expect(tx.booking.findFirst).toHaveBeenCalledWith({
      where: expect.objectContaining({
        spaceId: dto.spaceId,
        status: { not: BookingStatus.CANCELLED },
      }),
      select: { id: true },
    });
    expect(tx.booking.create).toHaveBeenCalledOnce();
  });

  it('rejects an overlapping active booking with HTTP 409', async () => {
    const { service, tx } = setup({ id: 20 });

    await expect(service.create(7, dto)).rejects.toBeInstanceOf(ConflictException);
    expect(tx.booking.create).not.toHaveBeenCalled();
  });
});
