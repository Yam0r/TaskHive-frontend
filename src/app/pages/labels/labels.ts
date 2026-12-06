import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';

import { HeaderComponent } from '../../components/header/header';
import { LabelDto } from '../../api/model/labelDto';
import { LanguageService } from '../../core/i18n/language.service';
import { LABEL_COLORS } from '../../core/labels/label-colors';
import { TaskStore } from '../../core/tasks/task-store.service';

/** Admin page: the shared label dictionary everyone picks from. */
@Component({
  selector: 'app-labels',
  imports: [TranslocoPipe, HeaderComponent, FormsModule],
  templateUrl: './labels.html',
  styleUrl: './labels.scss',
})
export class LabelsComponent implements OnInit {
  private readonly store = inject(TaskStore);
  private readonly languageService = inject(LanguageService);

  readonly labels = this.store.labels;
  readonly colors = LABEL_COLORS;

  // New label form
  newName = '';
  readonly newColor = signal(LABEL_COLORS[1]);

  // Inline editing: one row at a time
  readonly editingId = signal<number | null>(null);
  editName = '';
  readonly editColor = signal(LABEL_COLORS[0]);

  readonly confirmDeleteId = signal<number | null>(null);
  readonly busy = signal(false);
  readonly errors = signal<string[]>([]);

  ngOnInit(): void {
    this.store.load();
  }

  async create(): Promise<void> {
    const name = this.newName.trim();
    if (!name) return;
    await this.run(() => this.store.createLabel(name, this.newColor()));
    if (!this.errors().length) {
      this.newName = '';
    }
  }

  startEdit(label: LabelDto): void {
    this.editingId.set(label.id ?? null);
    this.editName = label.name ?? '';
    this.editColor.set(label.color && LABEL_COLORS.includes(label.color) ? label.color : LABEL_COLORS[0]);
    this.confirmDeleteId.set(null);
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }

  async saveEdit(id: number): Promise<void> {
    const name = this.editName.trim();
    if (!name) return;
    await this.run(() => this.store.updateLabel(id, name, this.editColor()));
    if (!this.errors().length) {
      this.editingId.set(null);
    }
  }

  /** First click asks, second click deletes. */
  async remove(id: number): Promise<void> {
    if (this.confirmDeleteId() !== id) {
      this.confirmDeleteId.set(id);
      return;
    }
    await this.run(() => this.store.deleteLabel(id));
    this.confirmDeleteId.set(null);
  }

  private async run(action: () => Promise<void>): Promise<void> {
    this.busy.set(true);
    this.errors.set([]);
    try {
      await action();
    } catch (error) {
      this.errors.set(this.toMessages(error));
    } finally {
      this.busy.set(false);
    }
  }

  private toMessages(error: unknown): string[] {
    if (error instanceof HttpErrorResponse) {
      if (Array.isArray(error.error?.errors)) return error.error.errors;
      if (typeof error.error?.error === 'string') return [error.error.error];
    }
    return [this.languageService.translate('auth.errors.generic')];
  }
}
