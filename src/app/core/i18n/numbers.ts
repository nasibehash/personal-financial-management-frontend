const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const DECIMAL_SEPARATORS = /[.٫/]/;
const MAX_INTEGER_DIGITS = 15;

export function toLatinDigits(text: string): string {
  return text
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
}

export function toPersianDigits(text: string): string {
  return text.replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

/**
 * Normalises free text typed by the user into a canonical amount string:
 * latin digits, an optional "." decimal separator and at most two decimals.
 */
export function sanitizeAmount(text: string): string {
  const normalised = toLatinDigits(text)
    .replace(/[٫/]/g, '.')
    .replace(/[^0-9.]/g, '');
  const dot = normalised.indexOf('.');
  const rawInteger = dot === -1 ? normalised : normalised.slice(0, dot);
  const integer = rawInteger.replace(/^0+(?=\d)/, '').slice(0, MAX_INTEGER_DIGITS);
  if (dot === -1) {
    return integer;
  }
  const fraction = normalised
    .slice(dot + 1)
    .replace(/\./g, '')
    .slice(0, 2);
  return `${integer || '0'}.${fraction}`;
}

export function groupAmount(canonical: string): string {
  const [integer, fraction] = canonical.split('.');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
}

export function displayAmount(canonical: string, persian: boolean): string {
  const grouped = groupAmount(canonical);
  return persian ? toPersianDigits(grouped).replace('.', '٫') : grouped;
}

export function parseAmount(canonical: string): number | null {
  if (canonical === '' || canonical === '.') {
    return null;
  }
  const value = Number(canonical);
  return Number.isFinite(value) ? value : null;
}

export function isSignificant(char: string): boolean {
  return /[0-9۰-۹٠-٩]/.test(char) || DECIMAL_SEPARATORS.test(char);
}
