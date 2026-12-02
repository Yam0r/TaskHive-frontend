import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { ProjectService } from '../../api/api/project.service';
import { TasksService } from '../../api/api/tasks.service';
import { UsersService } from '../../api/api/users.service';
import { TaskDto } from '../../api/model/taskDto';
import { isOverdue, TaskStore, todayIso } from './task-store.service';

const shift = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

describe('isOverdue', () => {
  it('is true for an open task due yesterday', () => {
    expect(isOverdue({ name: 'a', status: 'IN_PROGRESS', dueDate: shift(-1) })).toBe(true);
  });

  it('is false for a task due today', () => {
    expect(isOverdue({ name: 'a', status: 'NOT_STARTED', dueDate: todayIso() })).toBe(false);
  });

  it('is false for a completed task, even if late', () => {
    expect(isOverdue({ name: 'a', status: 'COMPLETED', dueDate: shift(-5) })).toBe(false);
  });
});

describe('TaskStore', () => {
  const tasks: TaskDto[] = [
    { id: 1, name: 'Late', status: 'NOT_STARTED', dueDate: shift(-2), projectId: 1 },
    { id: 2, name: 'Doing', status: 'IN_PROGRESS', dueDate: shift(3), projectId: 1 },
    { id: 3, name: 'Done', status: 'COMPLETED', dueDate: shift(-1), projectId: 2 },
  ];
  const createANewTask = vi.fn((dto) => of({ id: 4, ...dto }));
  let store: TaskStore;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: TasksService, useValue: { getMyTasks: () => of(tasks), createANewTask } },
        { provide: ProjectService, useValue: { retrieveUsersProjects: () => of([{ id: 1, name: 'Backend' }, { id: 2, name: 'Frontend' }]) } },
        { provide: UsersService, useValue: { getMyProfileInfo: () => of({ id: 7, email: 'alice@gmail.com' }) } },
      ],
    });
    store = TestBed.inject(TaskStore);
    await store.load();
  });

  it('counts tasks by status and overdue', () => {
    expect(store.stats()).toEqual({ total: 3, notStarted: 1, inProgress: 1, completed: 1, overdue: 1 });
  });

  it('computes progress per project', () => {
    expect(store.projectProgress().map((p) => [p.project.name, p.done, p.total])).toEqual([
      ['Backend', 0, 2],
      ['Frontend', 1, 1],
    ]);
  });

  it('assigns a new task to the current user', async () => {
    await store.createTask({ name: 'New', dueDate: shift(1), status: 'NOT_STARTED', projectId: 1 });

    expect(createANewTask).toHaveBeenCalledWith(expect.objectContaining({ assigneeId: 7, projectId: 1 }));
    expect(store.stats().total).toBe(4);
  });

  it('cycles status To do -> In progress -> Done -> To do', () => {
    expect(store.nextStatus('NOT_STARTED')).toBe('IN_PROGRESS');
    expect(store.nextStatus('IN_PROGRESS')).toBe('COMPLETED');
    expect(store.nextStatus('COMPLETED')).toBe('NOT_STARTED');
  });

  it('forgets everything on logout', () => {
    store.reset();

    expect(store.tasks()).toEqual([]);
    expect(store.me()).toBeNull();
  });
});
