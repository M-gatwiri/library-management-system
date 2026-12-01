import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { BORROW_FINE_RATE_PER_DAY, DEFAULT_LOAN_DAYS } from '../config/transactional.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { calculateFine } from './fine-calculator.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { ListBorrowRequestsQueryDto } from './dto/list-borrow-requests-query.dto.js';

const requestInclude = {
  user: { select: { id: true, email: true, name: true, role: true, createdAt: true } },
  items: { include: { book: { include: { genre: true } } } },
} satisfies Prisma.BorrowRequestInclude;

const allowedTransitions: Record<BorrowStatus, BorrowStatus[]> = {
  PENDING: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
  APPROVED: [BorrowStatus.BORROWED, BorrowStatus.REJECTED],
  REJECTED: [],
  BORROWED: [BorrowStatus.RETURNED],
  RETURNED: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: number, dto: CreateBorrowRequestDto) {
    return this.prisma.$transaction(async (tx) => {
      const books = await tx.book.findMany({
        where: { id: { in: dto.bookIds } },
        select: { id: true },
      });
      if (books.length !== dto.bookIds.length) {
        const foundIds = new Set(books.map((book) => book.id));
        const missingIds = dto.bookIds.filter((id) => !foundIds.has(id));
        throw new NotFoundException(`Book(s) not found: ${missingIds.join(', ')}`);
      }

      const now = new Date();
      const dueDate = new Date(now);
      dueDate.setUTCDate(dueDate.getUTCDate() + DEFAULT_LOAN_DAYS);
      return tx.borrowRequest.create({
        data: {
          userId,
          dueDate,
          status: BorrowStatus.PENDING,
          items: { create: dto.bookIds.map((bookId) => ({ bookId })) },
        },
        include: requestInclude,
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async updateStatus(id: number, status: BorrowStatus) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const request = await tx.borrowRequest.findUnique({
          where: { id },
          include: { items: { include: { book: true } } },
        });
        if (!request) throw new NotFoundException(`Borrow request ${id} not found`);
        if (!allowedTransitions[request.status].includes(status)) {
          throw new BadRequestException(`Cannot change a borrow request from ${request.status} to ${status}`);
        }

        if (status === BorrowStatus.APPROVED) {
          for (const item of request.items) {
            const activeLoans = await tx.borrowRequestItem.count({
              where: {
                bookId: item.bookId,
                borrowRequest: { status: { in: [BorrowStatus.APPROVED, BorrowStatus.BORROWED] } },
              },
            });
            if (activeLoans >= item.book.totalCopies) {
              throw new ConflictException(`No copies of "${item.book.title}" are currently available`);
            }
          }
        }

        const returnDate = status === BorrowStatus.RETURNED ? new Date() : undefined;
        const fineAmount = returnDate ? calculateFine(request.dueDate, returnDate, BORROW_FINE_RATE_PER_DAY) : undefined;
        return tx.borrowRequest.update({
          where: { id },
          data: {
            status,
            ...(returnDate ? { returnDate, fineAmount } : {}),
          },
          include: requestInclude,
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('Inventory changed while processing this request; please retry');
      }
      throw error;
    }
  }

  async findAll(query: ListBorrowRequestsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: Prisma.BorrowRequestWhereInput = query.status ? { status: query.status } : {};
    const [data, total] = await this.prisma.$transaction([
      this.prisma.borrowRequest.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: requestInclude,
      }),
      this.prisma.borrowRequest.count({ where }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
