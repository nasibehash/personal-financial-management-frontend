import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { describeError } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { LangSwitch } from '../../shared/lang-switch';
import { ToastService } from '../../shared/toast';
import { AuthHero } from './auth-hero';
import { AuthLogo } from './auth-logo';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, AuthHero, AuthLogo, LangSwitch, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './register.html',
  styleUrl: './auth.scss',
})
export class Register {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
    lastName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
    userName: ['', [Validators.required, Validators.maxLength(256)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected invalid(name: 'firstName' | 'lastName' | 'userName' | 'password'): boolean {
    const control = this.form.controls[name];
    return control.touched && control.invalid;
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.error.set(null);
    const value = this.form.getRawValue();
    this.auth
      .register({
        ...value,
        firstName: value.firstName.trim(),
        lastName: value.lastName.trim(),
        userName: value.userName.trim(),
      })
      .subscribe({
        next: () => {
          this.toast.success(this.i18n.t('register.success'));
          void this.router.navigate(['/login']);
        },
        error: (err: unknown) => {
          this.error.set(describeError(err, this.i18n));
          this.submitting.set(false);
        },
      });
  }
}
