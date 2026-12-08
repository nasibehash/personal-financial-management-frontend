import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  computed,
  forwardRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { I18nService } from '../core/i18n/i18n.service';
import {
  fromJalali,
  jalaliMonthLength,
  parseIsoDate,
  toIsoDate,
  toJalali,
} from '../core/i18n/jalali';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { Icon } from './icon';

interface DayCell {
  day: number;
  iso: string;
  today: boolean;
  selected: boolean;
}

@Component({
  selector: 'app-date-field',
  imports: [Icon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateField), multi: true },
  ],
  templateUrl: './date-field.html',
  styleUrl: './date-field.scss',
})
export class DateField implements ControlValueAccessor, OnDestroy {
  protected readonly i18n = inject(I18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly fieldId = input.required<string>();
  readonly clearable = input(false);
  readonly invalid = input(false);
  readonly picked = output<void>();

  protected readonly value = signal('');
  protected readonly open = signal(false);
  protected readonly position = signal({ top: 0, left: 0 });
  private readonly closeOnScroll = () => this.open.set(false);
  private readonly viewYear = signal(0);
  private readonly viewMonth = signal(1);

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  protected readonly usePicker = computed(() => this.i18n.lang() === 'fa');

  protected readonly display = computed(() => {
    const date = parseIsoDate(this.value());
    if (!date) return '';
    const j = toJalali(date);
    const two = (n: number) => this.i18n.plain(n).padStart(2, this.i18n.plain(0));
    return `${this.i18n.plain(j.year)}/${two(j.month)}/${two(j.day)}`;
  });

  protected readonly title = computed(() => {
    const month = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long' }).format(
      fromJalali(this.viewYear(), this.viewMonth(), 15),
    );
    return `${month} ${this.i18n.plain(this.viewYear())}`;
  });

  protected readonly weekdays = computed(() => {
    const formatter = new Intl.DateTimeFormat('fa-IR', { weekday: 'narrow' });
    const saturday = new Date(2026, 0, 3);
    return Array.from({ length: 7 }, (_, index) =>
      formatter.format(new Date(2026, 0, saturday.getDate() + index)),
    );
  });

  protected readonly cells = computed<(DayCell | null)[]>(() => {
    const year = this.viewYear();
    const month = this.viewMonth();
    if (year === 0) return [];
    const offset = (fromJalali(year, month, 1).getDay() + 1) % 7;
    const todayIso = toIsoDate(new Date());
    const selected = this.value();
    const cells: (DayCell | null)[] = Array.from({ length: offset }, () => null);
    for (let day = 1; day <= jalaliMonthLength(year, month); day += 1) {
      const iso = toIsoDate(fromJalali(year, month, day));
      cells.push({ day, iso, today: iso === todayIso, selected: iso === selected });
    }
    return cells;
  });

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  protected onNativeChange(event: Event): void {
    this.commit((event.target as HTMLInputElement).value);
  }

  protected toggle(): void {
    if (this.open()) {
      this.open.set(false);
      return;
    }
    const base = parseIsoDate(this.value()) ?? new Date();
    const j = toJalali(base);
    this.viewYear.set(j.year);
    this.viewMonth.set(j.month);
    this.place();
    this.open.set(true);
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.closeOnScroll, true);
  }

  private place(): void {
    const width = 288;
    const height = 340;
    const rect = this.host.nativeElement.getBoundingClientRect();
    const rtl = this.i18n.isRtl();
    let left = rtl ? rect.right - width : rect.left;
    left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
    let top = rect.bottom + 6;
    if (top + height > window.innerHeight && rect.top - height - 6 > 0) {
      top = rect.top - height - 6;
    }
    this.position.set({ top, left });
    window.addEventListener('scroll', this.closeOnScroll, true);
  }

  protected shift(delta: number): void {
    let month = this.viewMonth() + delta;
    let year = this.viewYear();
    if (month > 12) {
      month = 1;
      year += 1;
    } else if (month < 1) {
      month = 12;
      year -= 1;
    }
    this.viewYear.set(year);
    this.viewMonth.set(month);
  }

  protected pick(iso: string): void {
    this.commit(iso);
    this.open.set(false);
  }

  protected today(): void {
    this.pick(toIsoDate(new Date()));
  }

  protected clear(): void {
    this.pick('');
  }

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }

  @HostListener('keydown.escape', ['$event'])
  protected onEscape(event: Event): void {
    if (this.open()) {
      event.stopPropagation();
      this.open.set(false);
    }
  }

  private commit(value: string): void {
    this.value.set(value);
    this.onChange(value);
    this.onTouched();
    this.picked.emit();
  }
}
