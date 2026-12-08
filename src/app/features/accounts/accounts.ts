import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { describeError } from '../../core/api-error';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { AccountsService } from '../../core/data.services';
import { ACCOUNT_TYPES, Account, AccountType, LIABILITY_TYPES } from '../../core/models';
import { ConfirmDialog } from '../../shared/confirm-dialog';
import { EmptyState } from '../../shared/empty-state';
import { formatMoney } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { Modal } from '../../shared/modal';
import { MoneyInput } from '../../shared/money-input';
import { ToastService } from '../../shared/toast';

@Component({
  selector: 'app-accounts',
  imports: [ReactiveFormsModule, Icon, Modal, ConfirmDialog, EmptyState, MoneyInput, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './accounts.html',
  styleUrl: './accounts.scss',
})
export class Accounts {
  private readonly api = inject(AccountsService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(I18nService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly accountTypes = ACCOUNT_TYPES;
  protected readonly accounts = signal<Account[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);

  protected readonly formOpen = signal(false);
  protected readonly editing = signal<Account | null>(null);
  protected readonly saving = signal(false);
  protected readonly formError = signal<string | null>(null);

  protected readonly deleting = signal<Account | null>(null);
  protected readonly deletingBusy = signal(false);

  protected readonly form = this.fb.group({
    accountName: ['', [Validators.required, Validators.maxLength(100)]],
    accountType: ['Cash' as AccountType, [Validators.required]],
    openingBalance: [0 as number | null, [Validators.required, Validators.min(0)]],
    creditLimit: [null as number | null],
  });

  protected readonly selectedType = signal<AccountType>('Cash');
  protected readonly isCreditCard = computed(() => this.selectedType() === 'CreditCard');

  protected readonly netWorth = computed(() =>
    this.accounts().reduce(
      (sum, account) =>
        sum + (LIABILITY_TYPES.includes(account.accountType) ? -account.balance : account.balance),
      0,
    ),
  );
  protected readonly currency = computed(() => this.accounts()[0]?.currencyCode ?? 'USD');

  constructor() {
    this.load();
    this.form.controls.accountType.valueChanges.subscribe((type) => {
      this.selectedType.set(type);
      this.syncCreditLimitValidators();
    });
  }

  protected money(value: number, currency: string): string {
    return formatMoney(value, currency, this.i18n.locale());
  }

  protected isLiability(account: Account): boolean {
    return LIABILITY_TYPES.includes(account.accountType);
  }

  protected usageLabel(account: Account): string {
    return this.i18n.t('accounts.usage', {
      percent: new Intl.NumberFormat(this.i18n.locale(), { style: 'percent' }).format(
        this.usage(account) / 100,
      ),
      limit: formatMoney(account.creditLimit ?? 0, account.currencyCode, this.i18n.locale()),
    });
  }

  protected availableCreditLabel(account: Account): string {
    const available = Math.max(0, (account.creditLimit ?? 0) - account.balance);
    return this.i18n.t('accounts.availableCredit', {
      amount: formatMoney(available, account.currencyCode, this.i18n.locale()),
    });
  }

  protected usage(account: Account): number {
    if (!account.creditLimit) return 0;
    return Math.min(100, Math.round((account.balance / account.creditLimit) * 100));
  }

  protected openCreate(): void {
    this.editing.set(null);
    this.form.reset({ accountName: '', accountType: 'Cash', openingBalance: 0, creditLimit: null });
    this.form.controls.accountType.enable();
    this.form.controls.openingBalance.enable();
    this.selectedType.set('Cash');
    this.syncCreditLimitValidators();
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected openEdit(account: Account): void {
    this.editing.set(account);
    this.form.reset({
      accountName: account.accountName,
      accountType: account.accountType,
      openingBalance: account.balance,
      creditLimit: account.creditLimit,
    });
    this.form.controls.accountType.disable();
    this.form.controls.openingBalance.disable();
    this.selectedType.set(account.accountType);
    this.syncCreditLimitValidators();
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected closeForm(): void {
    this.formOpen.set(false);
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const creditLimit = this.isCreditCard() ? value.creditLimit : null;
    const editing = this.editing();
    this.saving.set(true);
    this.formError.set(null);

    const request$: Observable<unknown> = editing
      ? this.api.update(editing.id, { accountName: value.accountName.trim(), creditLimit })
      : this.api.create({
          accountName: value.accountName.trim(),
          accountType: value.accountType,
          openingBalance: value.openingBalance ?? 0,
          creditLimit,
        });

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.toast.success(this.i18n.t(editing ? 'accounts.updated' : 'accounts.created'));
        this.load();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.formError.set(describeError(err, this.i18n));
      },
    });
  }

  protected confirmDelete(): void {
    const account = this.deleting();
    if (!account) return;
    this.deletingBusy.set(true);
    this.api.remove(account.id).subscribe({
      next: () => {
        this.deletingBusy.set(false);
        this.deleting.set(null);
        this.toast.success(this.i18n.t('accounts.deleted'));
        this.load();
      },
      error: (err: unknown) => {
        this.deletingBusy.set(false);
        this.deleting.set(null);
        this.toast.error(describeError(err, this.i18n));
      },
    });
  }

  protected load(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.api.list().subscribe({
      next: (accounts) => {
        this.accounts.set(accounts);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loadError.set(describeError(err, this.i18n));
        this.loading.set(false);
      },
    });
  }

  private syncCreditLimitValidators(): void {
    const control = this.form.controls.creditLimit;
    if (this.isCreditCard()) {
      control.setValidators([Validators.required, Validators.min(0.01)]);
    } else {
      control.clearValidators();
      control.setValue(null);
    }
    control.updateValueAndValidity({ emitEvent: false });
  }
}
