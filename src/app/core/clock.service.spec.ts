import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ClockService } from './clock.service';

describe('ClockService', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-25T10:00:30Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('follows the server clock when the browser clock runs ahead', () => {
    const clock = new ClockService();
    clock.sync('Wed, 25 Nov 2026 10:00:00 GMT');
    expect(clock.now().toISOString()).toBe('2026-11-25T10:00:00.000Z');
    vi.advanceTimersByTime(5000);
    expect(clock.now().toISOString()).toBe('2026-11-25T10:00:05.000Z');
  });

  it('follows the server clock when the browser clock runs behind', () => {
    const clock = new ClockService();
    clock.sync('Wed, 25 Nov 2026 10:05:00 GMT');
    expect(clock.now().toISOString()).toBe('2026-11-25T10:05:00.000Z');
  });

  it('stays a minute in the past until the server time is known', () => {
    const clock = new ClockService();
    expect(clock.now().toISOString()).toBe('2026-11-25T09:59:30.000Z');
  });

  it('ignores missing or invalid headers', () => {
    const clock = new ClockService();
    clock.sync(null);
    clock.sync('not a date');
    expect(clock.now().toISOString()).toBe('2026-11-25T09:59:30.000Z');
  });
});
