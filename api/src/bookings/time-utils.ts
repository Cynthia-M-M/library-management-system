/**
 * Parses a 24-hour "HH:MM" time string into total minutes since midnight.
 * Example: "08:30" -> 510, "10:15" -> 615.
 */
export function parseTimeToMinutes(time: string): number {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) {
    throw new Error(`Invalid time format "${time}". Expected HH:MM (24-hour).`);
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 60 + minutes;
}

/**
 * Checks whether two [start, end) time intervals on the same date overlap,
 * comparing numeric minutes since midnight rather than lexical strings.
 *
 * Two intervals overlap iff: existingStart < newEnd AND existingEnd > newStart.
 */
export function hasTimeOverlap(
  existingStart: string,
  existingEnd: string,
  newStart: string,
  newEnd: string,
): boolean {
  const existingStartMin = parseTimeToMinutes(existingStart);
  const existingEndMin = parseTimeToMinutes(existingEnd);
  const newStartMin = parseTimeToMinutes(newStart);
  const newEndMin = parseTimeToMinutes(newEnd);

  return existingStartMin < newEndMin && existingEndMin > newStartMin;
}
