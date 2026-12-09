import { Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { TaskStatisticsDto } from '../../api/model/taskStatisticsDto';
import { EmptyStateComponent } from '../empty-state/empty-state';

interface StatusRow {
  key: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  count: number;
  tone: 'todo' | 'progress' | 'done';
}

/**
 * Status split as one stacked bar plus exact counts. A doughnut for a handful of tasks
 * was decoration; a bar and three numbers read at a glance and stay honest with 2 tasks.
 */
@Component({
  selector: 'app-status-chart',
  imports: [TranslocoPipe, EmptyStateComponent],
  templateUrl: './status-chart.html',
  styleUrl: './status-chart.scss',
})
export class StatusChartComponent {
  readonly stats = input<TaskStatisticsDto>({
    totalTasks: 0,
    notStartedTasks: 0,
    inProgressTasks: 0,
    completedTasks: 0,
  });

  /** Set by the parent once tasks are loaded and there are none. */
  readonly empty = input(false);

  readonly total = computed(() => this.stats().totalTasks ?? 0);

  readonly rows = computed<StatusRow[]>(() => {
    const s = this.stats();
    return [
      { key: 'NOT_STARTED', count: s.notStartedTasks ?? 0, tone: 'todo' },
      { key: 'IN_PROGRESS', count: s.inProgressTasks ?? 0, tone: 'progress' },
      { key: 'COMPLETED', count: s.completedTasks ?? 0, tone: 'done' },
    ];
  });
}
