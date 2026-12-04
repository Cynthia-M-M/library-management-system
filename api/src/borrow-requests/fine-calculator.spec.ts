import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when returned on time or early', () => {
    const due = new Date('2026-01-10T12:00:00Z');
    const onTime = new Date('2026-01-10T10:00:00Z');
    const early = new Date('2026-01-08T12:00:00Z');

    expect(calculateFine(due, onTime)).toBe(0);
    expect(calculateFine(due, early)).toBe(0);
  });

  it('charges for each day late accurately', () => {
    const due = new Date('2026-01-10T00:00:00Z');
    const returned3DaysLate = new Date('2026-01-13T00:00:00Z');

    expect(calculateFine(due, returned3DaysLate, 10)).toBe(30);
  });

  it('respects custom daily fine rates', () => {
    const due = new Date('2026-01-10T00:00:00Z');
    const returned5DaysLate = new Date('2026-01-15T00:00:00Z');

    expect(calculateFine(due, returned5DaysLate, 15)).toBe(75);
  });
});

