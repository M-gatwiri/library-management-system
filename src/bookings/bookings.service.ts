import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { ListBookingsQueryDto } from './dto/list-bookings-query.dto.js';

const bookingInclude = {
  user: { select: { id: true, email: true, name: true, role: true, createdAt: true } },
  space: true,
} satisfies Prisma.BookingInclude;

const bookingTransitions: Record<BookingStatus, BookingStatus[]> = {
  PENDING: [BookingStatus.CONFIRMED, BookingStatus.CANCELLED],
  CONFIRMED: [BookingStatus.CANCELLED],
  CANCELLED: [],
};

function utcWallDate(date: string): Date {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new BadRequestException('Booking date is not a valid calendar date');
  }
  return parsed;
}

function utcWallTime(date: string, time: string): Date {
  const normalizedTime = time.length === 5 ? `${time}:00` : time;
  const parsed = new Date(`${date}T${normalizedTime}.000Z`);
  if (!Number.isFinite(parsed.getTime())) throw new BadRequestException('Booking time is invalid');
  return parsed;
}

function isSqliteWriteConflict(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') return true;
  const value = error as { code?: unknown; message?: unknown };
  return value?.code === 'SQLITE_BUSY' ||
    (typeof value?.message === 'string' && /SQLITE_BUSY|database is locked|write conflict/i.test(value.message));
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const date = utcWallDate(dto.date);
    const startTime = utcWallTime(dto.date, dto.startTime);
    const endTime = utcWallTime(dto.date, dto.endTime);
    if (endTime <= startTime) throw new BadRequestException('End time must be later than start time');
    const now = new Date();
    if (date < utcWallDate(now.toISOString().slice(0, 10)) || (date.toISOString().slice(0, 10) === now.toISOString().slice(0, 10) && startTime <= now)) {
      throw new BadRequestException('Bookings must be scheduled for a future time');
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const space = await tx.space.findUnique({ where: { id: dto.spaceId }, select: { id: true } });
        if (!space) throw new NotFoundException(`Space ${dto.spaceId} not found`);

        const overlapping = await tx.booking.findFirst({
          where: {
            spaceId: dto.spaceId,
            date,
            status: { not: BookingStatus.CANCELLED },
            startTime: { lt: endTime },
            endTime: { gt: startTime },
          },
          select: { id: true },
        });
        if (overlapping) throw new ConflictException('That space is already booked for part of the selected time');

        return tx.booking.create({
          data: { userId, spaceId: dto.spaceId, date, startTime, endTime, status: BookingStatus.PENDING },
          include: bookingInclude,
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (isSqliteWriteConflict(error)) {
        throw new ConflictException('The selected slot was reserved at the same time; please choose another slot');
      }
      throw error;
    }
  }

  async findAll(query: ListBookingsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: Prisma.BookingWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.date ? { date: utcWallDate(query.date) } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.booking.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
        include: bookingInclude,
      }),
      this.prisma.booking.count({ where }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateStatus(id: number, status: BookingStatus) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException(`Booking ${id} not found`);
    if (!bookingTransitions[booking.status].includes(status)) {
      throw new BadRequestException(`Cannot change a booking from ${booking.status} to ${status}`);
    }
    return this.prisma.booking.update({ where: { id }, data: { status }, include: bookingInclude });
  }
}
