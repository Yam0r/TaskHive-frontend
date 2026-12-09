import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { TranslocoPipe } from '@jsverse/transloco';

import { TasksService } from '../../api/api/tasks.service';
import { TaskActivityDto } from '../../api/model/taskActivityDto';
import { TaskDto } from '../../api/model/taskDto';
import { LanguageService } from '../../core/i18n/language.service';
import { isOverdue, TASK_STATUSES, TaskStore, todayIso } from '../../core/tasks/task-store.service';
import { ThemeService } from '../../core/theme/theme.service';
import { EmptyStateComponent } from '../empty-state/empty-state';

type View = 'activity' | 'weekAhead';
type BarChart = {
  data: ChartConfiguration<'bar'>['data'];
  options: ChartConfiguration<'bar'>['options'];
};

const STATUS_TOKENS = {
  NOT_STARTED: '--color-status-todo',
  IN_PROGRESS: '--color-status-progress',
  COMPLETED: '--color-status-done',
} as const;

const DAYS = 7;

/**
 * Two views of the same card:
 * - activity: tasks created and completed per day over the last 7 days (GET /tasks/my/activity)
 * - week ahead: tasks due in the next 7 days by status, plus an "overdue" column (from the task list)
 */
/** Below this many created/completed (or due) tasks in 7 days the chart is replaced by a note. */
const MIN_EVENTS = 3;

@Component({
  selector: 'app-activity-chart',
  imports: [BaseChartDirective, TranslocoPipe, EmptyStateComponent],
  templateUrl: './activity-chart.html',
  styleUrl: './activity-chart.scss',
})
export class ActivityChartComponent {
  private readonly themeService = inject(ThemeService);
  private readonly languageService = inject(LanguageService);
  private readonly store = inject(TaskStore);
  private readonly tasksApi = inject(TasksService);

  readonly view = signal<View>('activity');
  /** null until the first response, so "no activity" isn't shown while it's still loading. */
  private readonly activity = signal<TaskActivityDto[] | null>(null);
  readonly activityError = signal(false);

  /**
   * computed(), not a field set in effect(): with zoneless change detection a
   * plain field change doesn't re-render the template, a signal does.
   */
  readonly chart = computed<BarChart>(() => {
    this.themeService.theme(); // canvas can't read CSS variables: re-read colours on theme change
    this.languageService.language();
    return this.view() === 'activity'
      ? this.buildActivity(this.activity() ?? [])
      : this.buildWeekAhead(this.store.tasks());
  });

  /**
   * Fewer than MIN_EVENTS bars in the whole week: a chart with one or two bars is decoration,
   * so show a short note instead.
   */
  readonly isEmpty = computed(() => {
    if (this.view() === 'activity' && this.activity() === null) {
      return false;
    }
    const events = this.chart().data.datasets
      .flatMap((dataset) => dataset.data as number[])
      .reduce((sum, value) => sum + (value || 0), 0);
    return events < MIN_EVENTS;
  });

  constructor() {
    // Reload activity whenever the task list changes (task created, completed, reopened...)
    effect((onCleanup) => {
      this.store.tasks();
      const subscription = untracked(() =>
        this.tasksApi.getMyActivity(DAYS, this.browserTimeZone()).subscribe({
          next: (days) => {
            this.activity.set(days);
            this.activityError.set(false);
          },
          error: () => this.activityError.set(true),
        }),
      );
      onCleanup(() => subscription.unsubscribe());
    });
  }

  private buildActivity(days: TaskActivityDto[]): BarChart {
    const css = (name: string) => this.themeService.cssVar(name);
    const t = (key: string) => this.languageService.translate(key);
    const format = new Intl.DateTimeFormat(this.languageService.locale(), { weekday: 'short', day: 'numeric' });

    return {
      data: {
        labels: days.map((d) => format.format(this.parseDate(d.date ?? todayIso()))),
        datasets: [
          {
            label: t('activity.created'),
            data: days.map((d) => d.created ?? 0),
            backgroundColor: css('--color-status-todo'),
            borderRadius: 4,
            barPercentage: 0.6,
            categoryPercentage: 0.7,
            maxBarThickness: 28,
          },
          {
            label: t('activity.completed'),
            data: days.map((d) => d.completed ?? 0),
            backgroundColor: css('--color-status-done'),
            borderRadius: 4,
            barPercentage: 0.6,
            categoryPercentage: 0.7,
            maxBarThickness: 28,
          },
        ],
      },
      options: this.options(false),
    };
  }

  private buildWeekAhead(tasks: TaskDto[]): BarChart {
    const css = (name: string) => this.themeService.cssVar(name);
    const t = (key: string) => this.languageService.translate(key);
    const days = this.nextDays();

    return {
      data: {
        labels: [t('weekAhead.overdue'), ...days.map((d) => d.label)],
        datasets: TASK_STATUSES.map((status) => ({
          label: t('status.' + status),
          data: [
            // Overdue column: only open tasks can be overdue
            tasks.filter((task) => task.status === status && isOverdue(task)).length,
            ...days.map((d) => tasks.filter((task) => task.status === status && task.dueDate === d.iso).length),
          ],
          backgroundColor: css(STATUS_TOKENS[status]),
          borderRadius: 4,
          barPercentage: 0.6,
          categoryPercentage: 0.8,
          maxBarThickness: 36,
        })),
      },
      options: this.options(true),
    };
  }

  private options(stacked: boolean): ChartConfiguration<'bar'>['options'] {
    const css = (name: string) => this.themeService.cssVar(name);
    const muted = css('--color-text-muted');
    return {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { stacked, grid: { display: false }, ticks: { color: muted } },
        y: {
          stacked,
          beginAtZero: true,
          grid: { color: css('--color-border') },
          ticks: { color: muted, precision: 0 },
        },
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: { color: muted, usePointStyle: true, boxWidth: 8 },
        },
        tooltip: {
          backgroundColor: css('--color-surface-active'),
          titleColor: css('--color-text'),
          bodyColor: css('--color-text'),
          cornerRadius: 8,
        },
      },
    };
  }

  /** Today and the 6 following days: ISO date for matching, short label for the axis. */
  private nextDays(): { iso: string; label: string }[] {
    const format = new Intl.DateTimeFormat(this.languageService.locale(), { weekday: 'short', day: 'numeric' });
    const today = this.parseDate(todayIso());
    return Array.from({ length: DAYS }, (_, i) => {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      return { iso, label: format.format(date) };
    });
  }

  /** yyyy-MM-dd as a local date (new Date('2026-12-01') would be UTC midnight). */
  private parseDate(iso: string): Date {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  /** e.g. "Europe/Prague", so the backend counts days the way the user sees them. */
  private browserTimeZone(): string {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  }
}
