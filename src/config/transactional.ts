const configuredFineRate = Number(process.env.BORROW_FINE_RATE_PER_DAY ?? 50);

if (!Number.isFinite(configuredFineRate) || configuredFineRate < 0) {
  throw new Error('BORROW_FINE_RATE_PER_DAY must be a finite, non-negative number');
}

export const BORROW_FINE_RATE_PER_DAY = configuredFineRate;
export const DEFAULT_LOAN_DAYS = 14;
