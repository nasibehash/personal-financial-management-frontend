import { toDateInput } from '../../shared/format';

export type RangePreset = 'thisMonth' | 'lastMonth' | 'last30' | 'thisYear';

export interface DateRange {
  from: string;
  to: string;
}

export function rangeFor(preset: RangePreset, now = new Date()): DateRange {
  const year = now.getFullYear();
  const month = now.getMonth();
  switch (preset) {
    case 'thisMonth':
      return {
        from: toDateInput(new Date(year, month, 1)),
        to: toDateInput(new Date(year, month + 1, 0)),
      };
    case 'lastMonth':
      return {
        from: toDateInput(new Date(year, month - 1, 1)),
        to: toDateInput(new Date(year, month, 0)),
      };
    case 'last30':
      return { from: toDateInput(new Date(year, month, now.getDate() - 29)), to: toDateInput(now) };
    case 'thisYear':
      return { from: toDateInput(new Date(year, 0, 1)), to: toDateInput(new Date(year, 11, 31)) };
  }
}

const NICE_STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

/** Rounds a chart maximum up to a value that gives readable axis labels. */
export function niceMax(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 1;
  }
  const magnitude = Math.pow(10, Math.floor(Math.log10(value)));
  const fraction = value / magnitude;
  const step = NICE_STEPS.find((candidate) => fraction <= candidate + 1e-9) ?? 10;
  return step * magnitude;
}

export function share(part: number, total: number): number {
  return total > 0 ? part / total : 0;
}
