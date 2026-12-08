import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { describeError } from '../../core/api-error';
import { ReportsService } from '../../core/data.services';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { CategoryBreakdownItem, IncomeVsExpense, MonthlySummary } from '../../core/models';
import { DateField } from '../../shared/date-field';
import { EmptyState } from '../../shared/empty-state';
import { formatMoney } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { RangePreset, niceMax, rangeFor, share } from './report-math';

type Kind = 'Expense' | 'Income';

interface Slice {
  id: string;
  label: string;
  value: number;
  percent: number;
  color: string;
  dash: string;
  offset: number;
}

interface Bar {
  x: number;
  y: number;
  height: number;
  kind: 'income' | 'expense';
  title: string;
}

const KIND_TYPE: Record<Kind, number> = { Income: 1, Expense: 2 };
const DONUT_LENGTH = 2 * Math.PI * 52;
const PALETTE = [
  'var(--c1)',
  'var(--c2)',
  'var(--c3)',
  'var(--c4)',
  'var(--c5)',
  'var(--c6)',
  'var(--c7)',
  'var(--c8)',
];

const CHART = { width: 720, height: 260, left: 56, right: 8, top: 12, bottom: 28 };
const PLOT_WIDTH = CHART.width - CHART.left - CHART.right;
const PLOT_HEIGHT = CHART.height - CHART.top - CHART.bottom;
const BAR_WIDTH = 16;

@Component({
  selector: 'app-reports',
  imports: [ReactiveFormsModule, TranslatePipe, Icon, EmptyState, DateField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reports.html',
  styleUrl: './reports.scss',
})
export class Reports {
  private readonly api = inject(ReportsService);
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly i18n = inject(I18nService);

  protected readonly presets: RangePreset[] = ['thisMonth', 'lastMonth', 'last30', 'thisYear'];
  protected readonly preset = signal<RangePreset | null>('thisMonth');
  protected readonly range = this.fb.group(rangeFor('thisMonth'));
  protected readonly rangeError = signal<string | null>(null);

  protected readonly summary = signal<IncomeVsExpense | null>(null);
  protected readonly summaryLoading = signal(true);
  protected readonly summaryError = signal<string | null>(null);

  protected readonly breakdown = signal<CategoryBreakdownItem[]>([]);
  protected readonly breakdownLoading = signal(true);
  protected readonly breakdownError = signal<string | null>(null);
  protected readonly kind = signal<Kind>('Expense');

  protected readonly year = signal(new Date().getFullYear());
  protected readonly monthly = signal<MonthlySummary[]>([]);
  protected readonly monthlyLoading = signal(true);
  protected readonly monthlyError = signal<string | null>(null);

  protected readonly chart = CHART;
  protected readonly donutLength = DONUT_LENGTH;

  protected readonly currency = computed(() => this.summary()?.currency ?? 'USD');

  protected readonly comparison = computed(() => {
    const data = this.summary();
    const max = Math.max(data?.totalIncome ?? 0, data?.totalExpense ?? 0);
    return {
      income: share(data?.totalIncome ?? 0, max) * 100,
      expense: share(data?.totalExpense ?? 0, max) * 100,
    };
  });

  protected readonly slices = computed<Slice[]>(() => {
    const type = KIND_TYPE[this.kind()];
    const items = this.breakdown()
      .filter((item) => item.transactionType === type && item.totalAmount > 0)
      .sort((a, b) => b.totalAmount - a.totalAmount);
    const total = items.reduce((sum, item) => sum + item.totalAmount, 0);
    let offset = 0;
    return items.map((item, index) => {
      const fraction = share(item.totalAmount, total);
      const length = fraction * DONUT_LENGTH;
      const slice: Slice = {
        id: item.categoryId,
        label: item.categoryName,
        value: item.totalAmount,
        percent: Math.round(fraction * 100),
        color: PALETTE[index % PALETTE.length],
        dash: `${length} ${DONUT_LENGTH - length}`,
        offset: -offset,
      };
      offset += length;
      return slice;
    });
  });

  protected readonly breakdownTotal = computed(() =>
    this.slices().reduce((sum, slice) => sum + slice.value, 0),
  );

  protected readonly rows = computed(() =>
    this.monthly().map((entry) => ({
      month: entry.month,
      income: entry.result.totalIncome.amount,
      expense: entry.result.totalExpense.amount,
      net: entry.result.newBalance,
    })),
  );

  protected readonly hasMonthlyData = computed(() =>
    this.rows().some((row) => row.income > 0 || row.expense > 0),
  );

  protected readonly yMax = computed(() =>
    niceMax(Math.max(0, ...this.rows().map((row) => Math.max(row.income, row.expense)))),
  );

  protected readonly ticks = computed(() =>
    [0, 1, 2, 3, 4].map((step) => {
      const value = (this.yMax() * step) / 4;
      return { value, y: CHART.top + PLOT_HEIGHT - (PLOT_HEIGHT * step) / 4 };
    }),
  );

  protected readonly bars = computed<Bar[]>(() => {
    const band = PLOT_WIDTH / 12;
    const max = this.yMax();
    const first = CHART.left + (band - 2 * BAR_WIDTH - 4) / 2;
    return this.rows().flatMap((row) => {
      const x = first + (row.month - 1) * band;
      const incomeHeight = (row.income / max) * PLOT_HEIGHT;
      const expenseHeight = (row.expense / max) * PLOT_HEIGHT;
      return [
        {
          x,
          y: CHART.top + PLOT_HEIGHT - incomeHeight,
          height: incomeHeight,
          kind: 'income' as const,
          title: `${this.monthName(row.month, 'long')} · ${this.i18n.t('reports.income')}: ${this.money(row.income)}`,
        },
        {
          x: x + BAR_WIDTH + 4,
          y: CHART.top + PLOT_HEIGHT - expenseHeight,
          height: expenseHeight,
          kind: 'expense' as const,
          title: `${this.monthName(row.month, 'long')} · ${this.i18n.t('reports.expenses')}: ${this.money(row.expense)}`,
        },
      ];
    });
  });

  constructor() {
    this.loadRange();
    this.loadMonthly();
  }

  protected money(value: number): string {
    return formatMoney(value, this.currency(), this.i18n.locale());
  }

  protected compact(value: number): string {
    return new Intl.NumberFormat(this.i18n.locale(), {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  }

  protected percent(value: number): string {
    return new Intl.NumberFormat(this.i18n.locale(), { style: 'percent' }).format(value / 100);
  }

  protected monthName(month: number, style: 'short' | 'long' = 'short'): string {
    const locale = this.i18n.lang() === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-US';
    return new Intl.DateTimeFormat(locale, { month: style }).format(new Date(2026, month - 1, 1));
  }

  protected monthX(month: number): number {
    return CHART.left + (PLOT_WIDTH / 12) * (month - 0.5);
  }

  protected selectPreset(preset: RangePreset): void {
    this.preset.set(preset);
    this.range.setValue(rangeFor(preset));
    this.loadRange();
  }

  protected applyRange(): void {
    this.preset.set(null);
    this.loadRange();
  }

  protected shiftYear(delta: number): void {
    this.year.update((year) => year + delta);
    this.loadMonthly();
  }

  protected loadRange(): void {
    const { from, to } = this.range.getRawValue();
    if (!from || !to) {
      return;
    }
    if (from > to) {
      this.rangeError.set(this.i18n.t('reports.rangeError'));
      return;
    }
    this.rangeError.set(null);

    this.summaryLoading.set(true);
    this.summaryError.set(null);
    this.api.incomeVsExpense(from, to).subscribe({
      next: (summary) => {
        this.summary.set(summary);
        this.summaryLoading.set(false);
      },
      error: (err: unknown) => {
        this.summaryError.set(describeError(err, this.i18n));
        this.summaryLoading.set(false);
      },
    });

    this.breakdownLoading.set(true);
    this.breakdownError.set(null);
    this.api.categoryBreakdown(from, to).subscribe({
      next: (items) => {
        this.breakdown.set(items);
        this.breakdownLoading.set(false);
      },
      error: (err: unknown) => {
        this.breakdownError.set(describeError(err, this.i18n));
        this.breakdownLoading.set(false);
      },
    });
  }

  protected loadMonthly(): void {
    this.monthlyLoading.set(true);
    this.monthlyError.set(null);
    this.api.monthlySummary(this.year()).subscribe({
      next: (months) => {
        this.monthly.set(months);
        this.monthlyLoading.set(false);
      },
      error: (err: unknown) => {
        this.monthlyError.set(describeError(err, this.i18n));
        this.monthlyLoading.set(false);
      },
    });
  }
}
