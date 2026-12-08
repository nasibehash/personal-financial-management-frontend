import { describe, expect, it } from 'vitest';
import { displayAmount, groupAmount, parseAmount, sanitizeAmount } from './numbers';

describe('amount helpers', () => {
  it('accepts Persian, Arabic and latin digits', () => {
    expect(sanitizeAmount('۱۲۳۴')).toBe('1234');
    expect(sanitizeAmount('١٢٣')).toBe('123');
    expect(sanitizeAmount('1۲3۴')).toBe('1234');
  });

  it('ignores existing separators and junk characters', () => {
    expect(sanitizeAmount('1,234,567')).toBe('1234567');
    expect(sanitizeAmount('۱٬۲۳۴')).toBe('1234');
    expect(sanitizeAmount('12abc3')).toBe('123');
    expect(sanitizeAmount('-50')).toBe('50');
  });

  it('keeps at most two decimals and accepts the Persian decimal mark', () => {
    expect(sanitizeAmount('12.3456')).toBe('12.34');
    expect(sanitizeAmount('۱۲٫۵')).toBe('12.5');
    expect(sanitizeAmount('.5')).toBe('0.5');
    expect(sanitizeAmount('12.')).toBe('12.');
  });

  it('drops leading zeros', () => {
    expect(sanitizeAmount('0005')).toBe('5');
    expect(sanitizeAmount('0')).toBe('0');
  });

  it('groups thousands with commas', () => {
    expect(groupAmount('10000000')).toBe('10,000,000');
    expect(groupAmount('1234.5')).toBe('1,234.5');
    expect(groupAmount('999')).toBe('999');
  });

  it('renders Persian digits when requested', () => {
    expect(displayAmount('10000000.5', true)).toBe('۱۰,۰۰۰,۰۰۰٫۵');
    expect(displayAmount('10000000.5', false)).toBe('10,000,000.5');
  });

  it('parses canonical text to numbers', () => {
    expect(parseAmount('1234.5')).toBe(1234.5);
    expect(parseAmount('12.')).toBe(12);
    expect(parseAmount('')).toBeNull();
  });
});
