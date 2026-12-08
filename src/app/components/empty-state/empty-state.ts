import { Component, input } from '@angular/core';

/**
 * Quiet placeholder shown in place of a chart or list that has nothing to show yet.
 * It keeps the height of the block it replaces, so the card doesn't jump when data arrives.
 */
@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.scss',
  host: { role: 'status' },
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly hint = input<string>('');
}
