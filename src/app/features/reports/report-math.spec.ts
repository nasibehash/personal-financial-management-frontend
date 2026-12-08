import { describe, expect, it } from 'vitest';
import { niceMax, rangeFor, share } from './report-math';

describe('rangeFor', () => {
  const now = new Date(2026, 10, 25);

  it('covers the current month', () => {
    expect(rangeFor('thisMonth', now)).toEqual({ from: '2026-11-01', to: '2026-11-30' });
  });

  it('covers the previous month, also across a year boundary', () => {
    expect(rangeFor('lastMonth', now)).toEqual({ from: '2026-10-01', to: '2026-10-31' });
    expect(rangeFor('lastMonth', new Date(2026, 0, 15))).toEqual({
      from: '2025-12-01',
      to: '2025-12-31',
    });
  });

  it('covers the last 30 days including today', () => {
    expect(rangeFor('last30', now)).toEqual({ from: '2026-10-27', to: '2026-11-25' });
  });

  it('covers the current year', () => {
    expect(rangeFor('thisYear', now)).toEqual({ from: '2026-01-01', to: '2026-12-31' });
  });
});

describe('niceMax', () => {
  it('rounds up to readable chart maximums', () => {
    expect(niceMax(450.5)).toBe(500);
    expect(niceMax(3000)).toBe(3000);
    expect(niceMax(3001)).toBe(4000);
    expect(niceMax(9)).toBe(10);
    expect(niceMax(0.07)).toBeCloseTo(0.08);
  });

  it('falls back to 1 for empty data', () => {
    expect(niceMax(0)).toBe(1);
    expect(niceMax(NaN)).toBe(1);
  });
});

describe('share', () => {
  it('returns a fraction and never divides by zero', () => {
    expect(share(25, 100)).toBe(0.25);
    expect(share(5, 0)).toBe(0);
  });
});
