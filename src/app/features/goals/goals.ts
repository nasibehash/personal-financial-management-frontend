import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, forkJoin } from 'rxjs';
import { describeError } from '../../core/api-error';
import { ClockService } from '../../core/clock.service';
import { AccountsService, GoalsService } from '../../core/data.services';
import { I18nService } from '../../core/i18n/i18n.service';
import { LocalDatePipe, TranslatePipe } from '../../core/i18n/translate.pipe';
import { Account, FinancialGoal, GoalContribution } from '../../core/models';
import { ConfirmDialog } from '../../shared/confirm-dialog';
import { DateField } from '../../shared/date-field';
import { EmptyState } from '../../shared/empty-state';
import {
  daysUntil,
  formatMoney,
  progressPercent,
  toApiDateTime,
  toDateInput,
} from '../../shared/format';
import { Icon } from '../../shared/icon';
import { Modal } from '../../shared/modal';
import { MoneyInput } from '../../shared/money-input';
import { ToastService } from '../../shared/toast';

type GoalTab = 'active' | 'archived';
type GoalStatus = 'active' | 'completed' | 'archived';

const RING_RADIUS = 24;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

@Component({
  selector: 'app-goals',
  imports: [
    ReactiveFormsModule,
    LocalDatePipe,
    TranslatePipe,
    Icon,
    Modal,
    ConfirmDialog,
    EmptyState,
    MoneyInput,
    DateField,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './goals.html',
  styleUrl: './goals.scss',
})
export class Goals {
  private readonly api = inject(GoalsService);
  private readonly accountsApi = inject(AccountsService);
  private readonly toast = inject(ToastService);
  private readonly clock = inject(ClockService);
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly i18n = inject(I18nService);

  protected readonly ringLength = RING_LENGTH;
  protected readonly ringRadius = RING_RADIUS;

  protected readonly goals = signal<FinancialGoal[]>([]);
  protected readonly accounts = signal<Account[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly tab = signal<GoalTab>('active');

  protected readonly visible = computed(() =>
    this.goals().filter((goal) => (this.tab() === 'archived' ? goal.isArchived : !goal.isArchived)),
  );
  protected readonly activeGoals = computed(() => this.goals().filter((goal) => !goal.isArchived));
  protected readonly totalSaved = computed(() =>
    this.activeGoals().reduce((sum, goal) => sum + goal.totalSaved, 0),
  );
  protected readonly totalTarget = computed(() =>
    this.activeGoals().reduce((sum, goal) => sum + goal.targetAmount, 0),
  );

  protected readonly formOpen = signal(false);
  protected readonly editing = signal<FinancialGoal | null>(null);
  protected readonly saving = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly goalForm = this.fb.group({
    goalName: ['', [Validators.required, Validators.maxLength(100)]],
    targetAmount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    targetDate: ['', [Validators.required]],
  });

  protected readonly contributing = signal<FinancialGoal | null>(null);
  protected readonly contributeSaving = signal(false);
  protected readonly contributeError = signal<string | null>(null);
  protected readonly moveFromAnother = signal(false);
  protected readonly contributeForm = this.fb.group({
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    accountId: ['', [Validators.required]],
    sourceAccountId: [''],
    date: [toDateInput(new Date()), [Validators.required]],
  });

  protected readonly detailsGoal = signal<FinancialGoal | null>(null);
  protected readonly contributions = signal<GoalContribution[]>([]);
  protected readonly contributionsLoading = signal(false);

  protected readonly releasing = signal<GoalContribution | null>(null);
  protected readonly releaseSaving = signal(false);
  protected readonly releaseError = signal<string | null>(null);
  protected readonly releaseForm = this.fb.group({
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    date: [toDateInput(new Date()), [Validators.required]],
  });

  protected readonly archiving = signal<FinancialGoal | null>(null);
  protected readonly archivingBusy = signal(false);

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.loadError.set(null);
    forkJoin({ goals: this.api.list(), accounts: this.accountsApi.list() }).subscribe({
      next: ({ goals, accounts }) => {
        this.goals.set(goals);
        this.accounts.set(accounts);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loadError.set(describeError(err, this.i18n));
        this.loading.set(false);
      },
    });
  }

  protected money(value: number, currency = 'USD'): string {
    return formatMoney(value, currency, this.i18n.locale());
  }

  protected progress(goal: FinancialGoal): number {
    return progressPercent(goal.totalSaved, goal.targetAmount);
  }

  protected percentText(value: number): string {
    return new Intl.NumberFormat(this.i18n.locale(), { style: 'percent' }).format(value / 100);
  }

  protected ringDash(goal: FinancialGoal): string {
    const filled = (RING_LENGTH * this.progress(goal)) / 100;
    return `${filled} ${RING_LENGTH}`;
  }

  protected status(goal: FinancialGoal): GoalStatus {
    if (goal.isArchived) return 'archived';
    return goal.totalSaved >= goal.targetAmount ? 'completed' : 'active';
  }

  protected deadline(goal: FinancialGoal): string {
    const days = daysUntil(goal.targetDate);
    if (days < 0) return this.i18n.t('goals.overdue');
    if (days === 0) return this.i18n.t('goals.dueToday');
    return this.i18n.t('goals.daysLeft', { days: this.i18n.number(days) });
  }

  protected isOverdue(goal: FinancialGoal): boolean {
    return !goal.isArchived && this.status(goal) !== 'completed' && daysUntil(goal.targetDate) < 0;
  }

  protected accountName(id: string): string {
    return this.accounts().find((account) => account.id === id)?.accountName ?? '—';
  }

  protected sourceChoices(): Account[] {
    const holding = this.contributeForm.controls.accountId.value;
    return this.accounts().filter((account) => account.id !== holding);
  }

  // ----- create and edit

  protected openCreate(): void {
    this.editing.set(null);
    this.goalForm.reset({ goalName: '', targetAmount: null, targetDate: '' });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected openEdit(goal: FinancialGoal): void {
    this.editing.set(goal);
    this.goalForm.reset({
      goalName: goal.goalName,
      targetAmount: goal.targetAmount,
      targetDate: goal.targetDate,
    });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected saveGoal(): void {
    this.goalForm.markAllAsTouched();
    if (this.goalForm.invalid) return;
    const value = this.goalForm.getRawValue();
    if (value.targetDate <= toDateInput(new Date())) {
      this.formError.set(this.i18n.t('goals.dateFuture'));
      return;
    }
    const request = {
      goalName: value.goalName.trim(),
      targetAmount: value.targetAmount ?? 0,
      currencyCode: 'USD',
      targetDate: value.targetDate,
    };
    const editing = this.editing();
    this.saving.set(true);
    this.formError.set(null);
    const request$: Observable<unknown> = editing
      ? this.api.update(editing.id, request)
      : this.api.create(request);
    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.toast.success(this.i18n.t(editing ? 'goals.updated' : 'goals.created'));
        this.load();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.formError.set(describeError(err, this.i18n));
      },
    });
  }

  // ----- contributions

  protected openContribute(goal: FinancialGoal): void {
    const accounts = this.accounts();
    this.contributeForm.reset({
      amount: null,
      accountId: accounts.length === 1 ? accounts[0].id : '',
      sourceAccountId: '',
      date: toDateInput(new Date()),
    });
    this.moveFromAnother.set(false);
    this.contributeError.set(null);
    this.contributing.set(goal);
  }

  protected toggleMove(checked: boolean): void {
    this.moveFromAnother.set(checked);
    this.contributeForm.patchValue({ sourceAccountId: '' });
  }

  protected saveContribution(): void {
    const goal = this.contributing();
    if (!goal) return;
    this.contributeForm.markAllAsTouched();
    const value = this.contributeForm.getRawValue();
    if (this.contributeForm.invalid || value.amount === null) return;
    if (value.amount > goal.remainingAmount) {
      this.contributeError.set(this.i18n.t('goals.maxExceeded'));
      return;
    }
    if (this.moveFromAnother() && !value.sourceAccountId) {
      this.contributeError.set(this.i18n.t('goals.sourceRequired'));
      return;
    }
    this.contributeSaving.set(true);
    this.contributeError.set(null);
    this.api
      .contribute({
        financialGoalId: goal.id,
        amount: value.amount,
        contributionDate: toApiDateTime(value.date, this.clock.now()),
        accountId: value.accountId,
        sourceAccountId: this.moveFromAnother() ? value.sourceAccountId : null,
      })
      .subscribe({
        next: () => {
          this.contributeSaving.set(false);
          this.contributing.set(null);
          this.toast.success(this.i18n.t('goals.contributed'));
          this.refreshAfterChange(goal.id);
        },
        error: (err: unknown) => {
          this.contributeSaving.set(false);
          this.contributeError.set(describeError(err, this.i18n));
        },
      });
  }

  protected openDetails(goal: FinancialGoal): void {
    this.detailsGoal.set(goal);
    this.loadContributions(goal.id);
  }

  private loadContributions(goalId: string): void {
    this.contributionsLoading.set(true);
    this.api.contributions(goalId).subscribe({
      next: (contributions) => {
        this.contributions.set(contributions);
        this.contributionsLoading.set(false);
      },
      error: (err: unknown) => {
        this.contributionsLoading.set(false);
        this.toast.error(describeError(err, this.i18n));
      },
    });
  }

  // ----- release

  protected openRelease(contribution: GoalContribution): void {
    this.releaseForm.reset({ amount: contribution.remainingAmount, date: toDateInput(new Date()) });
    this.releaseError.set(null);
    this.releasing.set(contribution);
  }

  protected closeRelease(): void {
    this.releasing.set(null);
  }

  protected saveRelease(): void {
    const contribution = this.releasing();
    if (!contribution) return;
    this.releaseForm.markAllAsTouched();
    const value = this.releaseForm.getRawValue();
    if (this.releaseForm.invalid || value.amount === null) return;
    if (value.amount > contribution.remainingAmount) {
      this.releaseError.set(
        this.i18n.t('goals.releaseMax', {
          amount: this.money(contribution.remainingAmount, contribution.currency),
        }),
      );
      return;
    }
    this.releaseSaving.set(true);
    this.releaseError.set(null);
    this.api
      .release({
        goalContributionId: contribution.id,
        releaseAmount: value.amount,
        releaseDate: toApiDateTime(value.date, this.clock.now()),
      })
      .subscribe({
        next: () => {
          this.releaseSaving.set(false);
          this.releasing.set(null);
          this.toast.success(this.i18n.t('goals.released'));
          this.refreshAfterChange(contribution.financialGoalId);
        },
        error: (err: unknown) => {
          this.releaseSaving.set(false);
          this.releaseError.set(describeError(err, this.i18n));
        },
      });
  }

  // ----- archive

  protected confirmArchive(): void {
    const goal = this.archiving();
    if (!goal) return;
    this.archivingBusy.set(true);
    this.api.archive(goal.id).subscribe({
      next: () => {
        this.archivingBusy.set(false);
        this.archiving.set(null);
        this.toast.success(this.i18n.t('goals.archived'));
        this.load();
      },
      error: (err: unknown) => {
        this.archivingBusy.set(false);
        this.archiving.set(null);
        this.toast.error(describeError(err, this.i18n));
      },
    });
  }

  private refreshAfterChange(goalId: string): void {
    this.load();
    if (this.detailsGoal()?.id === goalId) {
      this.loadContributions(goalId);
    }
  }
}
