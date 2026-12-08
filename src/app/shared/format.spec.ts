import { describe, expect, it } from 'vitest';
import {
  daysUntil,
  formatMoney,
  monthStart,
  progressPercent,
  toApiDateTime,
  toDateInput,
} from './format';

describe('format helpers', () => {
  it('formats currency amounts', () => {
    expect(formatMoney(1234.5, 'USD')).toContain('1,234.50');
  });

  it('falls back for unknown currency codes', () => {
    expect(formatMoney(5, 'NOT-A-CODE')).toContain('5.00');
  });

  it('formats dates for date inputs', () => {
    expect(toDateInput(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('returns the first day of the month', () => {
    expect(toDateInput(monthStart(new Date(2026, 4, 19)))).toBe('2026-05-01');
  });

  it('sends today as the current instant and other days as midday UTC', () => {
    const now = new Date(2026, 10, 24, 9, 30);
    expect(toApiDateTime('2026-11-24', now)).toBe(now.toISOString());
    expect(toApiDateTime('2026-11-20', now)).toBe('2026-11-20T12:00:00Z');
  });

  it('computes progress as a clamped percentage', () => {
    expect(progressPercent(250, 1000)).toBe(25);
    expect(progressPercent(1200, 1000)).toBe(100);
    expect(progressPercent(10, 0)).toBe(0);
  });

  it('counts the days until a date', () => {
    const now = new Date(2026, 10, 24, 18, 0);
    expect(daysUntil('2026-11-24', now)).toBe(0);
    expect(daysUntil('2026-12-04', now)).toBe(10);
    expect(daysUntil('2026-11-20', now)).toBe(-4);
  });
});
