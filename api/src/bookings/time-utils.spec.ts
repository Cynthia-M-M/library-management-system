import { hasTimeOverlap, parseTimeToMinutes } from './time-utils';

describe('time-utils', () => {
  describe('parseTimeToMinutes', () => {
    it('converts HH:MM strings into minutes since midnight', () => {
      expect(parseTimeToMinutes('00:00')).toBe(0);
      expect(parseTimeToMinutes('08:30')).toBe(510);
      expect(parseTimeToMinutes('10:15')).toBe(615);
      expect(parseTimeToMinutes('23:59')).toBe(1439);
    });

    it('throws on malformed time strings', () => {
      expect(() => parseTimeToMinutes('25:00')).toThrow();
      expect(() => parseTimeToMinutes('8:30')).toThrow();
      expect(() => parseTimeToMinutes('10:60')).toThrow();
    });
  });

  describe('hasTimeOverlap', () => {
    it('detects exact and partial overlaps', () => {
      // Exact duplicate
      expect(hasTimeOverlap('10:00', '12:00', '10:00', '12:00')).toBe(true);
      // Starts inside existing slot
      expect(hasTimeOverlap('10:00', '12:00', '11:00', '13:00')).toBe(true);
      // Ends inside existing slot
      expect(hasTimeOverlap('10:00', '12:00', '09:00', '11:00')).toBe(true);
      // Fully contained inside existing slot
      expect(hasTimeOverlap('09:00', '14:00', '10:30', '11:30')).toBe(true);
    });

    it('allows adjacent non-overlapping and separated time slots', () => {
      // Adjacent slots sharing boundary minute should NOT conflict
      expect(hasTimeOverlap('10:00', '11:00', '11:00', '12:00')).toBe(false);
      expect(hasTimeOverlap('11:00', '12:00', '10:00', '11:00')).toBe(false);
      // Separate slots
      expect(hasTimeOverlap('08:00', '09:00', '14:00', '15:00')).toBe(false);
    });
  });
});
