import { TestBed } from '@angular/core/testing';

import { EmptyStateComponent } from './empty-state';

describe('EmptyStateComponent', () => {
  function render(title: string, hint?: string): HTMLElement {
    const fixture = TestBed.createComponent(EmptyStateComponent);
    fixture.componentRef.setInput('title', title);
    if (hint !== undefined) {
      fixture.componentRef.setInput('hint', hint);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the title and the hint', () => {
    const el = render('No tasks yet', 'They will show up here.');

    expect(el.querySelector('.empty-title')?.textContent).toBe('No tasks yet');
    expect(el.querySelector('.empty-hint')?.textContent).toBe('They will show up here.');
  });

  it('leaves the hint out when there is none', () => {
    const el = render('No tasks yet');

    expect(el.querySelector('.empty-hint')).toBeNull();
  });
});
