import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { I18nService } from '../core/i18n/i18n.service';
import { displayAmount, isSignificant, parseAmount, sanitizeAmount } from '../core/i18n/numbers';

@Component({
  selector: 'app-money-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MoneyInput), multi: true },
  ],
  template: `
    <div class="wrap" [class.invalid]="invalid()" [class.rtl]="i18n.isRtl()">
      <input
        [id]="fieldId()"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        [value]="text()"
        [attr.placeholder]="placeholder()"
        (input)="onInput($event)"
        (blur)="onTouched()"
      />
      @if (suffix()) {
        <span class="suffix">{{ suffix() }}</span>
      }
    </div>
  `,
  styles: `
    .wrap {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 44px;
      padding: 0 14px;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: var(--surface);
      transition:
        border-color 0.15s ease,
        box-shadow 0.15s ease;

      &:focus-within {
        border-color: var(--brand);
        box-shadow: 0 0 0 4px var(--brand-soft);
      }

      &.invalid {
        border-color: var(--expense);
      }
    }
    input {
      flex: 1;
      min-width: 0;
      padding: 10px 0;
      border: 0;
      background: transparent;
      color: var(--text);
      font: inherit;
      font-variant-numeric: tabular-nums;
      direction: ltr;
      text-align: left;
      outline: none;
    }
    .rtl input {
      text-align: right;
    }
    .suffix {
      color: var(--text-3);
      font-size: 0.82rem;
      font-weight: 700;
    }
  `,
})
export class MoneyInput implements ControlValueAccessor {
  protected readonly i18n = inject(I18nService);

  readonly fieldId = input.required<string>();
  readonly invalid = input(false);
  readonly placeholder = input<string | null>('0');
  readonly suffix = input<string | null>('USD');

  private readonly canonical = signal('');
  protected readonly text = computed(() =>
    displayAmount(this.canonical(), this.i18n.lang() === 'fa'),
  );

  private onChange: (value: number | null) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  writeValue(value: number | null): void {
    this.canonical.set(value === null || value === undefined ? '' : sanitizeAmount(String(value)));
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  protected onInput(event: Event): void {
    const element = event.target as HTMLInputElement;
    const raw = element.value;
    const caret = element.selectionStart ?? raw.length;

    let significantBeforeCaret = 0;
    for (const char of raw.slice(0, caret)) {
      if (isSignificant(char)) significantBeforeCaret += 1;
    }

    const canonical = sanitizeAmount(raw);
    this.canonical.set(canonical);
    const formatted = displayAmount(canonical, this.i18n.lang() === 'fa');
    element.value = formatted;

    let position = 0;
    let seen = 0;
    while (position < formatted.length && seen < significantBeforeCaret) {
      if (isSignificant(formatted[position])) seen += 1;
      position += 1;
    }
    element.setSelectionRange(position, position);

    this.onChange(parseAmount(canonical));
  }
}
