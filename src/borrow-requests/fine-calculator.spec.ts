import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  const dueDate = new Date('2026-04-10T00:00:00.000Z');

  it('returns zero when a book is returned early', () => {
    expect(calculateFine(dueDate, new Date('2026-04-08T23:00:00.000Z'), 50)).toBe(0);
  });

  it('returns zero on the due calendar day', () => {
    expect(calculateFine(dueDate, new Date('2026-04-10T23:59:00.000Z'), 50)).toBe(0);
  });

  it('charges one daily rate for one overdue calendar day', () => {
    expect(calculateFine(dueDate, new Date('2026-04-11T00:01:00.000Z'), 50)).toBe(50);
  });

  it('multiplies the daily rate by the number of overdue days', () => {
    expect(calculateFine(dueDate, new Date('2026-04-14T12:00:00.000Z'), 25)).toBe(100);
  });
});
