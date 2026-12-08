import { describe, expect, it } from 'vitest';
import {
  fromJalali,
  isJalaliLeapYear,
  jalaliMonthLength,
  parseIsoDate,
  toIsoDate,
  toJalali,
} from './jalali';

const reference = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

function intlJalali(date: Date): [number, number, number] {
  const parts = reference.formatToParts(date);
  const pick = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return [pick('relatedYear') || pick('year'), pick('month'), pick('day')];
}

describe('jalali conversion', () => {
  it('matches Intl for a wide range of dates', () => {
    const start = new Date(1985, 0, 1).getTime();
    const end = new Date(2045, 0, 1).getTime();
    for (let time = start; time < end; time += 3 * 86_400_000) {
      const date = new Date(time);
      const [year, month, day] = intlJalali(date);
      expect(toJalali(date), toIsoDate(date)).toEqual({ year, month, day });
    }
  });

  it('round-trips every day over several years', () => {
    for (
      let time = new Date(2020, 0, 1).getTime();
      time < new Date(2032, 0, 1).getTime();
      time += 86_400_000
    ) {
      const date = new Date(time);
      const j = toJalali(date);
      expect(toIsoDate(fromJalali(j.year, j.month, j.day))).toBe(toIsoDate(date));
    }
  });

  it('knows Nowruz and leap years', () => {
    expect(toIsoDate(fromJalali(1404, 1, 1))).toBe('2025-03-21');
    expect(isJalaliLeapYear(1403)).toBe(true);
    expect(jalaliMonthLength(1403, 12)).toBe(30);
    expect(jalaliMonthLength(1404, 12)).toBe(29);
    expect(jalaliMonthLength(1404, 1)).toBe(31);
    expect(jalaliMonthLength(1404, 7)).toBe(30);
  });

  it('parses and formats ISO dates', () => {
    expect(parseIsoDate('2026-11-21')?.getDate()).toBe(21);
    expect(parseIsoDate('nope')).toBeNull();
  });
});
