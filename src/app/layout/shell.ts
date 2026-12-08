import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { I18nService } from '../core/i18n/i18n.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { Icon } from '../shared/icon';
import { LangSwitch } from '../shared/lang-switch';
import { LogoMark } from '../shared/logo-mark';
import { ThemeService } from '../shared/theme.service';
import { Wordmark } from '../shared/wordmark';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-shell',
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    Icon,
    LangSwitch,
    LogoMark,
    TranslatePipe,
    Wordmark,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  protected readonly auth = inject(AuthService);
  protected readonly themeService = inject(ThemeService);
  protected readonly i18n = inject(I18nService);
  protected readonly menuOpen = signal(false);

  protected readonly nav: NavItem[] = [
    { path: '/dashboard', label: 'nav.dashboard', icon: 'dashboard' },
    { path: '/transactions', label: 'nav.transactions', icon: 'swap' },
    { path: '/accounts', label: 'nav.accounts', icon: 'wallet' },
    { path: '/goals', label: 'nav.goals', icon: 'target' },
    { path: '/reports', label: 'nav.reports', icon: 'chart' },
    { path: '/categories', label: 'nav.categories', icon: 'tag' },
  ];

  protected readonly initial = computed(() =>
    (this.auth.userName() ?? '?').charAt(0).toUpperCase(),
  );
}
