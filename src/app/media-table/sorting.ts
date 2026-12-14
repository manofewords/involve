import { MEDIA_TYPE_LABELS, MediaEntry } from '../media/media-entry';
import { Column, DateColumn, MediaTypeColumn, TextColumn } from './columns';

export type SortDirection = 'asc' | 'desc';

export interface Sort {
  /** Key of the column to sort by. */
  readonly key: string;
  readonly direction: SortDirection;
}

/** Newest changes first. */
export const DEFAULT_SORT: Sort = { key: 'modified', direction: 'desc' };

export type SortableColumn = TextColumn | DateColumn | MediaTypeColumn;

export function isSortable(column: Column): column is SortableColumn {
  return (
    (column.type === 'text' || column.type === 'date' || column.type === 'mediaType') &&
    column.sortable === true
  );
}

// Case- and accent-insensitive, with numbers compared by value ("Notes 4" before "Notes 10").
const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });

/** Ascending comparator for a column: alphabetical for text and media type, chronological for dates. */
export function comparatorFor(column: SortableColumn): (a: MediaEntry, b: MediaEntry) => number {
  switch (column.type) {
    case 'text':
      return (a, b) => collator.compare(column.value(a), column.value(b));
    case 'date':
      return (a, b) => Date.parse(column.value(a)) - Date.parse(column.value(b));
    case 'mediaType':
      return (a, b) =>
        collator.compare(MEDIA_TYPE_LABELS[a.media.type], MEDIA_TYPE_LABELS[b.media.type]);
  }
}

/**
 * Returns the entries sorted by `sort`, as a new array. Equal entries keep their original order.
 * If the sort key names no sortable column, the original order is kept.
 */
export function sortEntries(
  entries: readonly MediaEntry[],
  columns: readonly Column[],
  sort: Sort,
): readonly MediaEntry[] {
  const column = columns.find((c) => c.key === sort.key);
  if (!column || !isSortable(column)) {
    return entries;
  }
  const compare = comparatorFor(column);
  const factor = sort.direction === 'asc' ? 1 : -1;
  return [...entries].sort((a, b) => factor * compare(a, b));
}

/**
 * The sort after a click on a column header: the active column flips its direction, another
 * column starts with the most useful direction (A–Z for text, newest first for dates).
 */
export function nextSort(current: Sort, column: SortableColumn): Sort {
  if (current.key === column.key) {
    return { key: column.key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
  }
  return { key: column.key, direction: column.type === 'date' ? 'desc' : 'asc' };
}
