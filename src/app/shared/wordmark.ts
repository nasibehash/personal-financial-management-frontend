import { ChangeDetectionStrategy, Component } from '@angular/core';

/** The brand name as written in the logo: "Spend" plus a highlighted "wise". It is never translated. */
@Component({
  selector: 'app-wordmark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="a">Spend</span><span class="b">wise</span>`,
  styles: `
    :host {
      font-weight: 800;
      letter-spacing: -0.02em;
      direction: ltr;
      unicode-bidi: isolate;
    }
    .b {
      color: var(--wordmark-accent, var(--brand-2));
    }
  `,
})
export class Wordmark {}
