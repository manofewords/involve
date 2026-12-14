import { MediaEntry } from '../media/media-entry';

interface ColumnBase {
  /** Stable key, used for the `data-column` attribute that the list layout positions cells by. */
  readonly key: string;
  readonly label: string;
}

/** Columns that can be sorted opt in with `sortable: true`. */
interface Sortable {
  readonly sortable?: boolean;
}

/** Short technical identifier, shown in monospace. */
export interface IdColumn extends ColumnBase {
  readonly type: 'id';
  readonly value: (entry: MediaEntry) => string;
}

/** Plain text. `emphasis` marks the column that names the entry (bold, card title on small screens). */
export interface TextColumn extends ColumnBase, Sortable {
  readonly type: 'text';
  readonly value: (entry: MediaEntry) => string;
  readonly emphasis?: boolean;
}

/** Date and time, rendered in a `<time>` element. `value` returns an ISO 8601 string. */
export interface DateColumn extends ColumnBase, Sortable {
  readonly type: 'date';
  readonly value: (entry: MediaEntry) => string;
}

/** Badge with the entry's media type. Sorts by its label. */
export interface MediaTypeColumn extends ColumnBase, Sortable {
  readonly type: 'mediaType';
}

/** Type-specific preview: thumbnail, play button, text excerpt or download link. */
export interface PreviewColumn extends ColumnBase {
  readonly type: 'preview';
}

export type Column = IdColumn | TextColumn | DateColumn | MediaTypeColumn | PreviewColumn;
export type ColumnType = Column['type'];

export const MEDIA_COLUMNS: readonly Column[] = [
  { key: 'id', label: 'ID', type: 'id', value: (entry) => entry.id },
  {
    key: 'name',
    label: 'Name',
    type: 'text',
    value: (entry) => entry.name,
    emphasis: true,
    sortable: true,
  },
  {
    key: 'description',
    label: 'Description',
    type: 'text',
    value: (entry) => entry.description,
    sortable: true,
  },
  {
    key: 'created',
    label: 'Created',
    type: 'date',
    value: (entry) => entry.createdAt,
    sortable: true,
  },
  {
    key: 'modified',
    label: 'Modified',
    type: 'date',
    value: (entry) => entry.modifiedAt,
    sortable: true,
  },
  { key: 'type', label: 'Type', type: 'mediaType', sortable: true },
  { key: 'preview', label: 'Preview', type: 'preview' },
];
