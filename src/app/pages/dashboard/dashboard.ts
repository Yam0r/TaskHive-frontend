import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';

import { HeaderComponent } from '../../components/header/header';
import { ActivityChartComponent } from '../../components/activity-chart/activity-chart';
import { StatusChartComponent } from '../../components/status-chart/status-chart';
import { DeadlineListComponent } from '../../components/deadline-list/deadline-list';
import { ProjectListComponent } from '../../components/project-list/project-list';
import { TaskDialogComponent } from '../../components/task-dialog/task-dialog';
import { TaskStatisticsDto } from '../../api/model/taskStatisticsDto';
import { isOverdue, TaskStore } from '../../core/tasks/task-store.service';

@Component({
  selector: 'app-dashboard',
  imports: [
    TranslocoPipe,
    HeaderComponent,
    ActivityChartComponent,
    StatusChartComponent,
    DeadlineListComponent,
    ProjectListComponent,
    TaskDialogComponent,
  ],
  // Chart.js is registered here, not app-wide, so it lands in the dashboard's lazy chunk
  providers: [provideCharts(withDefaultRegisterables())],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class DashboardComponent implements OnInit {
  private readonly store = inject(TaskStore);

  readonly loadError = this.store.error;
  readonly loading = this.store.loading;
  readonly dialogOpen = signal(false);

  /** The summary strip: what is still open and what needs attention. */
  readonly summary = computed(() => {
    const s = this.store.stats();
    return {
      open: s.total - s.completed,
      inProgress: s.inProgress,
      done: s.completed,
      overdue: this.store.tasks().filter(isOverdue).length,
    };
  });

  /**
   * Counted from the same task list as the other pages, so a status change
   * anywhere shows up here at once (no second request to /tasks/my/statistics).
   */
  readonly stats = computed<TaskStatisticsDto>(() => {
    const s = this.store.stats();
    return {
      totalTasks: s.total,
      notStartedTasks: s.notStarted,
      inProgressTasks: s.inProgress,
      completedTasks: s.completed,
    };
  });

  ngOnInit(): void {
    this.store.load();
  }
}
