import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { describeError } from '../../core/api-error';
import { I18nService } from '../../core/i18n/i18n.service';
import { LocalDatePipe, TranslatePipe } from '../../core/i18n/translate.pipe';
import { AccountsService, CategoriesService, TransactionsService } from '../../core/data.services';
import {
  Account,
  Category,
  PagedResult,
  Transaction,
  TransactionFilter,
  TransactionType,
} from '../../core/models';
import { ConfirmDialog } from '../../shared/confirm-dialog';
import { DateField } from '../../shared/date-field';
import { EmptyState } from '../../shared/empty-state';
import { formatMoney, toDateInput } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { Modal } from '../../shared/modal';
import { MoneyInput } from '../../shared/money-input';
import { ToastService } from '../../shared/toast';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-transactions',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LocalDatePipe,
    Icon,
    Modal,
    EmptyState,
    TranslatePipe,
    DateField,
    MoneyInput,
    ConfirmDialog,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './transactions.html',
  styleUrl: './transactions.scss',
})
export class Transactions {
  private readonly api = inject(TransactionsService);
  private readonly accountsApi = inject(AccountsService);
  private readonly categoriesApi = inject(CategoriesService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(I18nService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly accounts = signal<Account[]>([]);
  protected readonly accountsLoaded = signal(false);
  protected readonly categories = signal<Category[]>([]);
  protected readonly result = signal<PagedResult<Transaction> | null>(null);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);

  protected readonly filters = this.fb.group({
    type: [''],
    categoryId: [''],
    fromDate: [''],
    toDate: [''],
  });
  protected readonly page = signal(1);

  protected readonly deleting = signal<Transaction | null>(null);
  protected readonly deletingBusy = signal(false);

  protected readonly formOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly kind = signal<TransactionType>('Expense');

  protected readonly form = this.fb.group({
    sourceAccountId: [''],
    destinationAccountId: [''],
    categoryId: [''],
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    description: ['', [Validators.maxLength(500)]],
    transactionDate: [toDateInput(new Date()), [Validators.required]],
  });

  private readonly accountMap = computed(
    () => new Map(this.accounts().map((account) => [account.id, account])),
  );
  private readonly categoryMap = computed(
    () => new Map(this.categories().map((category) => [category.id, category])),
  );

  protected readonly formCategories = computed(() => {
    const kind = this.kind();
    return kind === 'Transfer' ? [] : this.categories().filter((c) => c.categoryType === kind);
  });

  protected readonly hasFilters = computed(() => {
    const value = this.filters.getRawValue();
    return Object.values(value).some((entry) => entry !== '');
  });

  constructor() {
    forkJoin({
      accounts: this.accountsApi.list(),
      categories: this.categoriesApi.list(),
    }).subscribe({
      next: ({ accounts, categories }) => {
        this.accounts.set(accounts);
        this.accountsLoaded.set(true);
        this.categories.set(categories);
      },
      error: (err: unknown) => this.toast.error(describeError(err, this.i18n)),
    });
    this.load();
  }

  protected accountName(id: string | null): string {
    return (id && this.accountMap().get(id)?.accountName) || '—';
  }

  protected categoryName(id: string | null): string {
    return (id && this.categoryMap().get(id)?.categoryName) || this.i18n.t('common.uncategorised');
  }

  protected money(transaction: Transaction): string {
    const sign =
      transaction.transactionType === 'Income'
        ? '+'
        : transaction.transactionType === 'Expense'
          ? '−'
          : '';
    return sign + formatMoney(transaction.amount, transaction.currencyCode, this.i18n.locale());
  }

  protected route(transaction: Transaction): string {
    switch (transaction.transactionType) {
      case 'Income':
        return this.i18n.t('transactions.toLabel', {
          account: this.accountName(transaction.destinationAccountId),
        });
      case 'Expense':
        return this.i18n.t('transactions.fromLabel', {
          account: this.accountName(transaction.sourceAccountId),
        });
      default:
        return `${this.accountName(transaction.sourceAccountId)} ${this.i18n.t('common.arrow')} ${this.accountName(transaction.destinationAccountId)}`;
    }
  }

  protected deleteName(transaction: Transaction): string {
    return transaction.description || this.categoryName(transaction.categoryId);
  }

  protected confirmDelete(): void {
    const transaction = this.deleting();
    if (!transaction) return;
    this.deletingBusy.set(true);
    this.api.remove(transaction.id).subscribe({
      next: () => {
        this.deletingBusy.set(false);
        this.deleting.set(null);
        this.toast.success(this.i18n.t('transactions.deleted'));
        const remaining = this.result()?.items.length ?? 0;
        if (remaining <= 1 && this.page() > 1) {
          this.page.update((page) => page - 1);
        }
        this.load();
        this.accountsApi.list().subscribe((accounts) => this.accounts.set(accounts));
      },
      error: (err: unknown) => {
        this.deletingBusy.set(false);
        this.deleting.set(null);
        this.toast.error(describeError(err, this.i18n));
      },
    });
  }

  protected applyFilters(): void {
    this.page.set(1);
    this.load();
  }

  protected clearFilters(): void {
    this.filters.reset({ type: '', categoryId: '', fromDate: '', toDate: '' });
    this.applyFilters();
  }

  protected goTo(page: number): void {
    this.page.set(page);
    this.load();
  }

  protected load(): void {
    const value = this.filters.getRawValue();
    const filter: TransactionFilter = {
      pageNumber: this.page(),
      pageSize: PAGE_SIZE,
      type: (value.type as TransactionType) || undefined,
      categoryId: value.categoryId || undefined,
      fromDate: value.fromDate || undefined,
      toDate: value.toDate || undefined,
    };
    this.loading.set(true);
    this.loadError.set(null);
    this.api.list(filter).subscribe({
      next: (result) => {
        this.result.set(result);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loadError.set(describeError(err, this.i18n));
        this.loading.set(false);
      },
    });
  }

  protected openCreate(): void {
    this.kind.set('Expense');
    this.form.reset({
      sourceAccountId: '',
      destinationAccountId: '',
      categoryId: '',
      amount: null,
      description: '',
      transactionDate: toDateInput(new Date()),
    });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected setKind(kind: TransactionType): void {
    this.kind.set(kind);
    this.form.patchValue({ categoryId: '' });
    this.formError.set(null);
  }

  protected save(): void {
    this.form.markAllAsTouched();
    const value = this.form.getRawValue();
    const kind = this.kind();
    const needsSource = kind !== 'Income';
    const needsDestination = kind !== 'Expense';

    if (this.form.invalid) return;
    if (needsSource && !value.sourceAccountId) {
      this.formError.set(this.i18n.t('transactions.needSource'));
      return;
    }
    if (needsDestination && !value.destinationAccountId) {
      this.formError.set(this.i18n.t('transactions.needDestination'));
      return;
    }
    if (kind === 'Transfer' && value.sourceAccountId === value.destinationAccountId) {
      this.formError.set(this.i18n.t('transactions.differentAccounts'));
      return;
    }

    this.saving.set(true);
    this.formError.set(null);
    this.api
      .create({
        transactionType: kind,
        sourceAccountId: needsSource ? value.sourceAccountId : null,
        destinationAccountId: needsDestination ? value.destinationAccountId : null,
        categoryId: kind === 'Transfer' ? null : value.categoryId || null,
        amount: value.amount ?? 0,
        description: value.description.trim() || null,
        transactionDate: value.transactionDate || null,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.formOpen.set(false);
          this.toast.success(this.i18n.t('transactions.created'));
          this.page.set(1);
          this.load();
          this.accountsApi.list().subscribe((accounts) => this.accounts.set(accounts));
        },
        error: (err: unknown) => {
          this.saving.set(false);
          this.formError.set(describeError(err, this.i18n));
        },
      });
  }
}
