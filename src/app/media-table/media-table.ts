import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { MediaPreview } from '../media-preview/media-preview';
import { MEDIA_TYPE_LABELS, MediaEntry } from '../media/media-entry';
import { Column, MEDIA_COLUMNS } from './columns';
import { DEFAULT_SORT, Sort, SortableColumn, isSortable, nextSort, sortEntries } from './sorting';

/**
 * Responsive data table. The markup is the same on every screen size: a semantic `<table>`.
 * CSS shows it as a list of cards on small screens and as a regular table from 64rem up.
 */
@Component({
  selector: 'app-media-table',
  imports: [DatePipe, MediaPreview],
  templateUrl: './media-table.html',
  styleUrl: './media-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaTable {
  readonly entries = input.required<readonly MediaEntry[]>();
  readonly columns = input<readonly Column[]>(MEDIA_COLUMNS);
  readonly caption = input('Media entries');
  /** Shown in place of the rows when there are no entries. */
  readonly emptyMessage = input('No entries yet.');
  /** Current sort. Two-way bindable, so a parent could persist it (e.g. in the URL). */
  readonly sort = model<Sort>(DEFAULT_SORT);

  /** Emitted when the user wants to view an entry's media (not for files, which are downloaded). */
  readonly view = output<MediaEntry>();

  protected readonly mediaTypeLabels = MEDIA_TYPE_LABELS;
  protected readonly isSortable = isSortable;

  protected readonly sortedEntries = computed(() =>
    sortEntries(this.entries(), this.columns(), this.sort()),
  );

  /** Caption for screen readers, including the current sort. */
  protected readonly fullCaption = computed(() => {
    const { key, direction } = this.sort();
    const column = this.columns().find((c) => c.key === key);
    return column && isSortable(column)
      ? `${this.caption()}, sorted by ${column.label}, ${direction === 'asc' ? 'ascending' : 'descending'}`
      : this.caption();
  });

  protected sortBy(column: SortableColumn): void {
    this.sort.update((current) => nextSort(current, column));
  }

  /** Value for `aria-sort`: only the sorted column gets one. */
  protected ariaSort(column: Column): 'ascending' | 'descending' | null {
    const { key, direction } = this.sort();
    if (key !== column.key) {
      return null;
    }
    return direction === 'asc' ? 'ascending' : 'descending';
  }
}
