import { Injectable, effect, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { I18nService } from './i18n.service';

@Injectable({ providedIn: 'root' })
export class AppTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly i18n = inject(I18nService);
  private titleKey: string | undefined;

  constructor() {
    super();
    effect(() => {
      this.i18n.lang();
      this.render();
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.titleKey = this.buildTitle(snapshot);
    this.render();
  }

  private render(): void {
    this.title.setTitle(this.titleKey ? this.i18n.t(this.titleKey) : this.i18n.t('app.name'));
  }
}
