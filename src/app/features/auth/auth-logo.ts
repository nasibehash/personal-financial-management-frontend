import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LogoMark } from '../../shared/logo-mark';
import { Wordmark } from '../../shared/wordmark';

/** The animated logo shown above the sign-in and registration forms. */
@Component({
  selector: 'app-auth-logo',
  imports: [LogoMark, Wordmark],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="stage" aria-hidden="false">
      <span class="glow"></span>
      <span class="glow second"></span>
      <app-logo-mark class="mark" [tile]="true" [animated]="true" [size]="112" />
    </div>
    <app-wordmark class="name" />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    .stage {
      position: relative;
      display: grid;
      place-items: center;
      width: 168px;
      height: 148px;
    }
    .mark {
      position: relative;
      filter: drop-shadow(0 14px 22px rgb(1 29 102 / 38%));
    }
    .glow {
      position: absolute;
      width: 150px;
      height: 150px;
      border-radius: 50%;
      background: radial-gradient(circle, rgb(28 123 224 / 38%), transparent 68%);
      animation: breathe 4.2s ease-in-out infinite;
    }
    .glow.second {
      width: 110px;
      height: 110px;
      background: radial-gradient(circle, rgb(255 194 14 / 32%), transparent 70%);
      transform: translate(34px, -30px);
      animation-delay: 1.4s;
    }
    .name {
      display: none;
      color: var(--text);
      font-size: 1.5rem;
      --wordmark-accent: var(--brand-2);
    }
    :host-context(html[data-theme='dark']) .name {
      --wordmark-accent: var(--accent);
    }
    @keyframes breathe {
      50% {
        opacity: 0.55;
        transform: scale(1.12);
      }
    }
    .glow.second {
      animation-name: breathe-offset;
    }
    @keyframes breathe-offset {
      50% {
        opacity: 0.5;
        transform: translate(34px, -30px) scale(1.18);
      }
    }
    @media (max-width: 900px) {
      .name {
        display: block;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .glow {
        animation: none;
      }
    }
  `,
})
export class AuthLogo {}
