import { Injectable, computed, effect, signal } from '@angular/core';
import { en } from './en';
import { fa } from './fa';

export type Lang = 'en' | 'fa';

const STORAGE_KEY = 'spendwise.lang';
const DICTIONARIES: Record<Lang, Record<string, string>> = { en, fa };

export type TranslateParams = Record<string, string | number>;

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>(this.initial());
  readonly isRtl = computed(() => this.lang() === 'fa');
  readonly locale = computed(() => (this.lang() === 'fa' ? 'fa-IR' : 'en-US'));
  readonly dateLocale = computed(() => (this.lang() === 'fa' ? 'fa-IR-u-ca-persian' : 'en-US'));

  constructor() {
    this.apply(this.lang());
    effect(() => this.apply(this.lang()));
  }

  toggle(): void {
    const next: Lang = this.lang() === 'fa' ? 'en' : 'fa';
    this.lang.set(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable */
    }
  }

  t(key: string, params?: TranslateParams): string {
    const template = DICTIONARIES[this.lang()][key] ?? DICTIONARIES.en[key] ?? key;
    if (!params) {
      return template;
    }
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in params ? String(params[name]) : match,
    );
  }

  number(value: number): string {
    return new Intl.NumberFormat(this.locale()).format(value);
  }

  plain(value: number): string {
    return new Intl.NumberFormat(this.locale(), { useGrouping: false }).format(value);
  }

  date(value: string | Date, style: 'medium' | 'short' | 'monthYear'): string {
    const date = typeof value === 'string' ? this.parse(value) : value;
    const options: Intl.DateTimeFormatOptions =
      style === 'medium'
        ? { year: 'numeric', month: 'short', day: 'numeric' }
        : style === 'short'
          ? { month: 'short', day: 'numeric' }
          : { year: 'numeric', month: 'long' };
    return new Intl.DateTimeFormat(this.dateLocale(), options).format(date);
  }

  private parse(value: string): Date {
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    return dateOnly
      ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
      : new Date(value);
  }

  private apply(lang: Lang): void {
    const root = document.documentElement;
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'fa' ? 'rtl' : 'ltr');
  }

  private initial(): Lang {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'en' || stored === 'fa') {
        return stored;
      }
    } catch {
      /* storage unavailable */
    }
    return navigator.language?.toLowerCase().startsWith('fa') ? 'fa' : 'en';
  }
}
