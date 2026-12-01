import { BorrowStatus } from '@prisma/client';
import { BORROW_FINE_RATE_PER_DAY } from '../config/transactional.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { BorrowRequestsService } from './borrow-requests.service.js';

describe('BorrowRequestsService.updateStatus', () => {
  it('calculates and persists the fine when a borrowed request is returned late', async () => {
    const dueDate = new Date();
    dueDate.setUTCHours(0, 0, 0, 0);
    dueDate.setUTCDate(dueDate.getUTCDate() - 2);
    const request = {
      id: 31,
      status: BorrowStatus.BORROWED,
      dueDate,
      items: [],
    };
    const tx = {
      borrowRequest: {
        findUnique: vi.fn().mockResolvedValue(request),
        update: vi.fn().mockImplementation(({ data }: { data: Record<string, unknown> }) => ({
          ...request,
          ...data,
        })),
      },
    };
    const prisma = {
      $transaction: vi.fn((callback: (transaction: typeof tx) => unknown) =>
        callback(tx),
      ),
    };
    const service = new BorrowRequestsService(prisma as unknown as PrismaService);

    const returned = await service.updateStatus(request.id, BorrowStatus.RETURNED);

    expect(returned.status).toBe(BorrowStatus.RETURNED);
    expect(returned.fineAmount).toBe(2 * BORROW_FINE_RATE_PER_DAY);
    expect(returned.returnDate).toBeInstanceOf(Date);
    expect(tx.borrowRequest.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: request.id },
        data: expect.objectContaining({
          status: BorrowStatus.RETURNED,
          fineAmount: 2 * BORROW_FINE_RATE_PER_DAY,
        }),
      }),
    );
  });
});
