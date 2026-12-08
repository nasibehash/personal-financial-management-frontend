import { Pipe, PipeTransform, inject } from '@angular/core';
import { I18nService, TranslateParams } from './i18n.service';

@Pipe({ name: 't', pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(key: string, params?: TranslateParams): string {
    return this.i18n.t(key, params);
  }
}

@Pipe({ name: 'localDate', pure: false })
export class LocalDatePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(value: string | Date, style: 'medium' | 'short' | 'monthYear' = 'medium'): string {
    return this.i18n.date(value, style);
  }
}
