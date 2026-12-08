import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { describeError } from '../../core/api-error';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { CategoriesService } from '../../core/data.services';
import { Category, CategoryType } from '../../core/models';
import { ConfirmDialog } from '../../shared/confirm-dialog';
import { EmptyState } from '../../shared/empty-state';
import { Icon } from '../../shared/icon';
import { Modal } from '../../shared/modal';
import { ToastService } from '../../shared/toast';

@Component({
  selector: 'app-categories',
  imports: [ReactiveFormsModule, Icon, Modal, ConfirmDialog, EmptyState, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './categories.html',
  styleUrl: './categories.scss',
})
export class Categories {
  private readonly api = inject(CategoriesService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(I18nService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly categories = signal<Category[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly tab = signal<CategoryType>('Expense');

  protected readonly visible = computed(() =>
    this.categories().filter((category) => category.categoryType === this.tab()),
  );

  protected readonly formOpen = signal(false);
  protected readonly editing = signal<Category | null>(null);
  protected readonly saving = signal(false);
  protected readonly formError = signal<string | null>(null);

  protected readonly deleting = signal<Category | null>(null);
  protected readonly deletingBusy = signal(false);

  protected readonly form = this.fb.group({
    categoryName: ['', [Validators.required, Validators.maxLength(100)]],
    categoryType: ['Expense' as CategoryType, [Validators.required]],
    description: ['', [Validators.maxLength(500)]],
  });

  constructor() {
    this.load();
  }

  protected openCreate(): void {
    this.editing.set(null);
    this.form.reset({ categoryName: '', categoryType: this.tab(), description: '' });
    this.form.controls.categoryType.enable();
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected openEdit(category: Category): void {
    this.editing.set(category);
    this.form.reset({
      categoryName: category.categoryName,
      categoryType: category.categoryType,
      description: category.description ?? '',
    });
    this.form.controls.categoryType.disable();
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const description = value.description.trim() || null;
    const editing = this.editing();
    this.saving.set(true);
    this.formError.set(null);

    const request$: Observable<unknown> = editing
      ? this.api.update(editing.id, { categoryName: value.categoryName.trim(), description })
      : this.api.create({
          categoryName: value.categoryName.trim(),
          categoryType: value.categoryType,
          description,
        });

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        if (!editing) this.tab.set(value.categoryType);
        this.toast.success(this.i18n.t(editing ? 'categories.updated' : 'categories.created'));
        this.load();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.formError.set(describeError(err, this.i18n));
      },
    });
  }

  protected confirmDelete(): void {
    const category = this.deleting();
    if (!category) return;
    this.deletingBusy.set(true);
    this.api.remove(category.id).subscribe({
      next: () => {
        this.deletingBusy.set(false);
        this.deleting.set(null);
        this.toast.success(this.i18n.t('categories.deleted'));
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
      next: (categories) => {
        this.categories.set(categories);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loadError.set(describeError(err, this.i18n));
        this.loading.set(false);
      },
    });
  }
}
