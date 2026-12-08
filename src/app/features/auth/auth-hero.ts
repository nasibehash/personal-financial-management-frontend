import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Icon } from '../../shared/icon';
import { LogoMark } from '../../shared/logo-mark';
import { Wordmark } from '../../shared/wordmark';

@Component({
  selector: 'app-auth-hero',
  imports: [Icon, LogoMark, TranslatePipe, Wordmark],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-logo-mark class="watermark" aria-hidden="true" [size]="560" />
    <div class="brand">
      <app-logo-mark aria-hidden="true" [tile]="true" [size]="48" />
      <app-wordmark class="word" />
    </div>
    <div>
      <h2>{{ 'auth.heroTitle' | t }}</h2>
      <p>{{ 'auth.heroText' | t }}</p>
    </div>
    <ul class="points">
      <li><app-icon name="wallet" /> {{ 'auth.point1' | t }}</li>
      <li><app-icon name="swap" /> {{ 'auth.point2' | t }}</li>
      <li><app-icon name="tag" /> {{ 'auth.point3' | t }}</li>
    </ul>
  `,
  styles: `
    :host {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 32px;
      padding: 48px;
      overflow: hidden;
      color: #fff;
      background:
        radial-gradient(900px 500px at 10% 0%, rgb(255 255 255 / 18%), transparent 60%),
        linear-gradient(145deg, #011d66, #0b46a6 55%, #1c7be0);
    }

    .brand {
      position: relative;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .word {
      font-size: 1.6rem;
      --wordmark-accent: var(--accent);
    }

    .watermark {
      position: absolute;
      inset-inline-end: -120px;
      inset-block-end: -90px;
      opacity: 0.08;
      pointer-events: none;
    }

    h2,
    p,
    .points {
      position: relative;
    }

    h2 {
      font-size: 2.3rem;
      line-height: 1.15;
      letter-spacing: -0.03em;
      max-width: 460px;
    }

    p {
      margin-top: 14px;
      max-width: 420px;
      opacity: 0.88;
    }

    .points {
      display: grid;
      gap: 12px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .points li {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border-radius: 14px;
      background: rgb(255 255 255 / 14%);
      backdrop-filter: blur(6px);
    }
  `,
  host: { class: 'hero' },
})
export class AuthHero {}
