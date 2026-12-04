/**
 * Calculates the overdue fine for a borrowed book.
 * 
 * Pure, typed calculation function with zero external framework dependencies.
 *
 * @param dueDate - The contractual date by which the book was supposed to be returned
 * @param returnDate - The actual date when the book was checked in / returned
 * @param ratePerDay - The daily fine amount (defaults to 10 currency units per day)
 * @returns The total fine amount (0 if returned on time or early, positive integer/float otherwise)
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay = 10,
): number {
  const dueTime = dueDate.getTime();
  const returnTime = returnDate.getTime();

  if (returnTime <= dueTime) {
    return 0;
  }

  const diffMs = returnTime - dueTime;
  const msInDay = 1000 * 60 * 60 * 24;
  const daysLate = Math.ceil(diffMs / msInDay);

  return Math.max(0, daysLate * ratePerDay);
}

