import { ChangeDetectionStrategy, Component, Injectable, inject, signal } from '@angular/core';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { Icon } from './icon';

export interface Toast {
  id: number;
  kind: 'success' | 'error';
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  readonly toasts = signal<Toast[]>([]);

  success(message: string): void {
    this.push('success', message);
  }

  error(message: string): void {
    this.push('error', message);
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((toast) => toast.id !== id));
  }

  private push(kind: Toast['kind'], message: string): void {
    const id = this.nextId++;
    this.toasts.update((list) => [...list, { id, kind, message }]);
    setTimeout(() => this.dismiss(id), 4500);
  }
}

@Component({
  selector: 'app-toast-host',
  imports: [Icon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="host" aria-live="polite">
      @for (toast of service.toasts(); track toast.id) {
        <div class="toast" [class.error]="toast.kind === 'error'" role="status">
          <app-icon [name]="toast.kind === 'success' ? 'check' : 'alert'" [size]="18" />
          <span>{{ toast.message }}</span>
          <button
            type="button"
            class="close"
            [attr.aria-label]="'common.close' | t"
            (click)="service.dismiss(toast.id)"
          >
            <app-icon name="x" [size]="16" />
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .host {
      position: fixed;
      inset-inline-end: 16px;
      bottom: 16px;
      z-index: 100;
      display: flex;
      flex-direction: column;
      gap: 10px;
      width: min(380px, calc(100vw - 32px));
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      border-radius: 14px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-inline-start: 4px solid var(--income);
      box-shadow: var(--shadow-lg);
      animation: slide 0.2s ease both;
      span {
        flex: 1;
        font-size: 0.9rem;
      }
      &.error {
        border-inline-start-color: var(--expense);
      }
    }
    .close {
      display: grid;
      place-items: center;
      border: 0;
      background: transparent;
      color: var(--text-3);
      cursor: pointer;
    }
    @keyframes slide {
      from {
        opacity: 0;
        transform: translateX(calc(16px * var(--dir, 1)));
      }
    }
  `,
})
export class ToastHost {
  protected readonly service = inject(ToastService);
}
