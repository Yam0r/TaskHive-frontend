import { TestBed } from '@angular/core/testing';
import { provideTransloco, TranslocoLoader } from '@jsverse/transloco';
import { of } from 'rxjs';

import { StatusChartComponent } from './status-chart';

class EmptyLoader implements TranslocoLoader {
  getTranslation() {
    return of({});
  }
}

describe('StatusChartComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideTransloco({
          config: { availableLangs: ['en'], defaultLang: 'en' },
          loader: EmptyLoader,
        }),
      ],
    });
  });

  function render(stats: { total: number; todo: number; progress: number; done: number }, empty = false) {
    const fixture = TestBed.createComponent(StatusChartComponent);
    fixture.componentRef.setInput('stats', {
      totalTasks: stats.total,
      notStartedTasks: stats.todo,
      inProgressTasks: stats.progress,
      completedTasks: stats.done,
    });
    fixture.componentRef.setInput('empty', empty);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows one count per status and skips empty bar segments', () => {
    const el = render({ total: 3, todo: 2, progress: 0, done: 1 });

    const counts = Array.from(el.querySelectorAll('.row-count')).map((n) => n.textContent?.trim());
    expect(counts).toEqual(['2', '0', '1']);
    expect(el.querySelectorAll('.segment').length).toBe(2);
  });

  it('shows the empty state instead of the bar when there are no tasks', () => {
    const el = render({ total: 0, todo: 0, progress: 0, done: 0 }, true);

    expect(el.querySelector('app-empty-state')).not.toBeNull();
    expect(el.querySelector('.bar')).toBeNull();
  });
});
