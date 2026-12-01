const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Counts overdue UTC calendar days. The time of day is ignored, so DST and
 * local timezone changes cannot shift a fine by one day.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (!Number.isFinite(dueDate.getTime()) || !Number.isFinite(returnDate.getTime())) {
    throw new RangeError('dueDate and returnDate must be valid dates');
  }
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError('ratePerDay must be a finite, non-negative number');
  }

  const dueDay = Date.UTC(dueDate.getUTCFullYear(), dueDate.getUTCMonth(), dueDate.getUTCDate());
  const returnedDay = Date.UTC(returnDate.getUTCFullYear(), returnDate.getUTCMonth(), returnDate.getUTCDate());
  const overdueDays = Math.max(0, Math.floor((returnedDay - dueDay) / MILLISECONDS_PER_DAY));
  return Math.max(0, overdueDays * ratePerDay);
}
