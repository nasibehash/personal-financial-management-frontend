import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from './icon';

@Component({
  selector: 'app-empty-state',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="empty">
      <span class="badge-icon"><app-icon [name]="icon()" [size]="26" /></span>
      <h2>{{ title() }}</h2>
      <p class="muted">{{ message() }}</p>
      <ng-content />
    </div>
  `,
  styles: `
    .empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 40px 16px;
      text-align: center;
    }
    .badge-icon {
      display: grid;
      place-items: center;
      width: 56px;
      height: 56px;
      margin-bottom: 8px;
      border-radius: 18px;
      background: var(--brand-soft);
      color: var(--brand);
    }
    p {
      max-width: 340px;
      margin-bottom: 12px;
    }
  `,
})
export class EmptyState {
  readonly icon = input('wallet');
  readonly title = input.required<string>();
  readonly message = input.required<string>();
}
