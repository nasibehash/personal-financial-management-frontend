import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../core/i18n/i18n.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';

@Component({
  selector: 'app-lang-switch',
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="switch"
      [attr.aria-label]="'lang.switchLabel' | t"
      (click)="i18n.toggle()"
    >
      {{ 'lang.switchTo' | t }}
    </button>
  `,
  styles: `
    .switch {
      height: 36px;
      padding: 0 14px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--surface);
      color: var(--text);
      font-weight: 600;
      cursor: pointer;
      &:hover {
        background: var(--surface-2);
      }
    }
  `,
})
export class LangSwitch {
  protected readonly i18n = inject(I18nService);
}
