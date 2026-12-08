import { ChangeDetectionStrategy, Component, HostListener, input, output } from '@angular/core';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { Icon } from './icon';

@Component({
  selector: 'app-modal',
  imports: [Icon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="backdrop" (click)="closed.emit()">
      <section
        class="dialog"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="title()"
        (click)="$event.stopPropagation()"
      >
        <header>
          <h2>{{ title() }}</h2>
          <button
            type="button"
            class="icon-btn"
            [attr.aria-label]="'common.close' | t"
            (click)="closed.emit()"
          >
            <app-icon name="x" />
          </button>
        </header>
        <div class="body"><ng-content /></div>
      </section>
    </div>
  `,
  styles: `
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 50;
      display: grid;
      place-items: center;
      padding: 16px;
      background: rgb(13 15 26 / 55%);
      backdrop-filter: blur(4px);
      animation: fade 0.15s ease backwards;
    }
    .dialog {
      width: min(560px, 100%);
      max-height: calc(100dvh - 32px);
      overflow: auto;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      box-shadow: var(--shadow-lg);
      animation: pop 0.18s ease backwards;
    }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-block: 18px 0;
      padding-inline: 24px 20px;
    }
    .body {
      padding: 20px 24px 24px;
    }
    @keyframes fade {
      from {
        opacity: 0;
      }
    }
    @keyframes pop {
      from {
        opacity: 0;
        transform: translateY(10px) scale(0.98);
      }
    }
  `,
})
export class Modal {
  readonly title = input.required<string>();
  readonly closed = output<void>();

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.closed.emit();
  }
}
