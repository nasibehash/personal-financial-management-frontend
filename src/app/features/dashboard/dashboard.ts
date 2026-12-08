import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { describeError } from '../../core/api-error';
import { I18nService } from '../../core/i18n/i18n.service';
import { LocalDatePipe, TranslatePipe } from '../../core/i18n/translate.pipe';
import { AuthService } from '../../core/auth.service';
import { AccountsService, CategoriesService, TransactionsService } from '../../core/data.services';
import { Account, Category, LIABILITY_TYPES, Transaction } from '../../core/models';
import { EmptyState } from '../../shared/empty-state';
import { formatMoney, monthStart, toDateInput } from '../../shared/format';
import { Icon } from '../../shared/icon';

interface Slice {
  label: string;
  value: number;
  color: string;
  percent: number;
  dash: string;
  offset: number;
}

const CIRCUMFERENCE = 2 * Math.PI * 52;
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

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, LocalDatePipe, TranslatePipe, Icon, EmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly accountsApi = inject(AccountsService);
  private readonly categoriesApi = inject(CategoriesService);
  private readonly transactionsApi = inject(TransactionsService);
  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);

  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly accounts = signal<Account[]>([]);
  protected readonly categories = signal<Category[]>([]);
  protected readonly monthTransactions = signal<Transaction[]>([]);
  protected readonly recent = signal<Transaction[]>([]);

  protected readonly monthLabel = new Date();

  protected percent(value: number): string {
    return new Intl.NumberFormat(this.i18n.locale(), { style: 'percent' }).format(value / 100);
  }

  protected accountCountLabel(): string {
    const count = this.accounts().length;
    return count === 1
      ? this.i18n.t('dashboard.accountCountOne')
      : this.i18n.t('dashboard.accountCount', { count: this.i18n.number(count) });
  }

  protected readonly currency = computed(() => this.accounts()[0]?.currencyCode ?? 'USD');

  protected readonly netWorth = computed(() =>
    this.accounts().reduce(
      (sum, account) =>
        sum + (LIABILITY_TYPES.includes(account.accountType) ? -account.balance : account.balance),
      0,
    ),
  );

  protected readonly income = computed(() => this.total('Income'));
  protected readonly expense = computed(() => this.total('Expense'));
  protected readonly net = computed(() => this.income() - this.expense());

  protected readonly savingsAccounts = computed(() =>
    this.accounts().filter((account) => account.accountType === 'Savings'),
  );

  protected readonly savingsBalance = computed(() =>
    this.savingsAccounts().reduce((sum, account) => sum + account.balance, 0),
  );

  protected readonly movedToSavings = computed(() => {
    const ids = new Set(this.savingsAccounts().map((account) => account.id));
    return this.monthTransactions()
      .filter((transaction) => transaction.transactionType === 'Transfer')
      .reduce((sum, transaction) => {
        const into =
          transaction.destinationAccountId !== null && ids.has(transaction.destinationAccountId);
        const out = transaction.sourceAccountId !== null && ids.has(transaction.sourceAccountId);
        return sum + (into ? transaction.amount : 0) - (out ? transaction.amount : 0);
      }, 0);
  });

  protected savingsHint(): string {
    if (this.savingsAccounts().length === 0) {
      return this.i18n.t('dashboard.noSavings');
    }
    const moved = this.movedToSavings();
    if (moved === 0) {
      return this.i18n.t('dashboard.thisMonth');
    }
    const amount = `\u2066${formatMoney(Math.abs(moved), this.currency(), this.i18n.locale())}\u2069`;
    return this.i18n.t(moved > 0 ? 'dashboard.savingsIn' : 'dashboard.savingsOut', { amount });
  }

  protected readonly slices = computed<Slice[]>(() => {
    const names = new Map(
      this.categories().map((category) => [category.id, category.categoryName]),
    );
    const totals = new Map<string, number>();
    for (const transaction of this.monthTransactions()) {
      if (transaction.transactionType !== 'Expense') continue;
      const label =
        (transaction.categoryId && names.get(transaction.categoryId)) ||
        this.i18n.t('common.uncategorised');
      totals.set(label, (totals.get(label) ?? 0) + transaction.amount);
    }
    const entries = [...totals.entries()].sort((a, b) => b[1] - a[1]);
    const sum = entries.reduce((acc, [, value]) => acc + value, 0);
    let offset = 0;
    return entries.slice(0, 8).map(([label, value], index) => {
      const percent = sum === 0 ? 0 : value / sum;
      const length = percent * CIRCUMFERENCE;
      const slice: Slice = {
        label,
        value,
        color: PALETTE[index % PALETTE.length],
        percent: Math.round(percent * 100),
        dash: `${length} ${CIRCUMFERENCE - length}`,
        offset: -offset,
      };
      offset += length;
      return slice;
    });
  });

  protected readonly greeting = computed(() => {
    const hour = new Date().getHours();
    const key =
      hour < 12 ? 'dashboard.morning' : hour < 18 ? 'dashboard.afternoon' : 'dashboard.evening';
    return this.i18n.t(key, { name: this.auth.userName() ?? '' });
  });

  constructor() {
    this.load();
  }

  protected money(value: number): string {
    return formatMoney(value, this.currency(), this.i18n.locale());
  }

  protected amount(transaction: Transaction): string {
    const sign =
      transaction.transactionType === 'Income'
        ? '+'
        : transaction.transactionType === 'Expense'
          ? '−'
          : '';
    return sign + formatMoney(transaction.amount, transaction.currencyCode, this.i18n.locale());
  }

  protected categoryName(id: string | null): string {
    return (
      this.categories().find((category) => category.id === id)?.categoryName ??
      this.i18n.t('common.uncategorised')
    );
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      accounts: this.accountsApi.list(),
      categories: this.categoriesApi.list(),
      month: this.transactionsApi.list({
        pageNumber: 1,
        pageSize: 100,
        fromDate: toDateInput(monthStart()),
      }),
      recent: this.transactionsApi.list({ pageNumber: 1, pageSize: 6 }),
    }).subscribe({
      next: ({ accounts, categories, month, recent }) => {
        this.accounts.set(accounts);
        this.categories.set(categories);
        this.monthTransactions.set(month.items);
        this.recent.set(recent.items);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.error.set(describeError(err, this.i18n));
        this.loading.set(false);
      },
    });
  }

  private total(type: 'Income' | 'Expense'): number {
    return this.monthTransactions()
      .filter((transaction) => transaction.transactionType === type)
      .reduce((sum, transaction) => sum + transaction.amount, 0);
  }
}
