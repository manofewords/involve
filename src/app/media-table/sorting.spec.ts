import { MediaEntry } from '../media/media-entry';
import { entryOfType } from '../../testing/entries';
import { MEDIA_COLUMNS } from './columns';
import { DEFAULT_SORT, SortableColumn, isSortable, nextSort, sortEntries } from './sorting';

const ids = (entries: readonly MediaEntry[]) => entries.map((entry) => entry.id);

function column(key: string): SortableColumn {
  const found = MEDIA_COLUMNS.find((c) => c.key === key);
  if (!found || !isSortable(found)) {
    throw new Error(`No sortable column ${key}`);
  }
  return found;
}

describe('isSortable', () => {
  it('allows name, description, created, modified and type, but not id and preview', () => {
    const sortable = MEDIA_COLUMNS.filter(isSortable).map((c) => c.key);
    expect(sortable).toEqual(['name', 'description', 'created', 'modified', 'type']);
  });
});

describe('sortEntries', () => {
  const a = entryOfType('video', {
    id: 'a',
    name: 'notes 10',
    createdAt: '2026-03-01T00:00:00Z',
    modifiedAt: '2026-05-01T00:00:00Z',
  });
  const b = entryOfType('audio', {
    id: 'b',
    name: 'Ärger',
    createdAt: '2026-01-01T00:00:00Z',
    modifiedAt: '2026-09-01T00:00:00Z',
  });
  const c = entryOfType('image', {
    id: 'c',
    name: 'Notes 9',
    createdAt: '2026-02-01T00:00:00Z',
    modifiedAt: '2026-01-01T00:00:00Z',
  });
  const entries = [a, b, c];

  it('sorts by modified date, newest first, by default', () => {
    expect(DEFAULT_SORT).toEqual({ key: 'modified', direction: 'desc' });
    expect(ids(sortEntries(entries, MEDIA_COLUMNS, DEFAULT_SORT))).toEqual(['b', 'a', 'c']);
  });

  it('sorts dates chronologically in both directions', () => {
    const asc = sortEntries(entries, MEDIA_COLUMNS, { key: 'created', direction: 'asc' });
    expect(ids(asc)).toEqual(['b', 'c', 'a']);
    const desc = sortEntries(entries, MEDIA_COLUMNS, { key: 'created', direction: 'desc' });
    expect(ids(desc)).toEqual(['a', 'c', 'b']);
  });

  it('sorts text alphabetically, ignoring case and accents, with numbers by value', () => {
    const asc = sortEntries(entries, MEDIA_COLUMNS, { key: 'name', direction: 'asc' });
    expect(ids(asc)).toEqual(['b', 'c', 'a']); // Ärger, Notes 9, notes 10
  });

  it('sorts the media type alphabetically by its label', () => {
    const asc = sortEntries(entries, MEDIA_COLUMNS, { key: 'type', direction: 'asc' });
    expect(ids(asc)).toEqual(['b', 'c', 'a']); // Audio, Image, Video
  });

  it('keeps the original order for equal values', () => {
    const same = [entryOfType('text', { id: '1' }), entryOfType('text', { id: '2' })];
    expect(ids(sortEntries(same, MEDIA_COLUMNS, { key: 'type', direction: 'desc' }))).toEqual([
      '1',
      '2',
    ]);
  });

  it.each(['id', 'preview', 'unknown'])('keeps the original order for "%s"', (key) => {
    expect(ids(sortEntries(entries, MEDIA_COLUMNS, { key, direction: 'asc' }))).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('does not change the input array', () => {
    sortEntries(entries, MEDIA_COLUMNS, { key: 'name', direction: 'asc' });
    expect(ids(entries)).toEqual(['a', 'b', 'c']);
  });
});

describe('nextSort', () => {
  it('flips the direction of the active column', () => {
    const sort = { key: 'name', direction: 'asc' } as const;
    expect(nextSort(sort, column('name'))).toEqual({ key: 'name', direction: 'desc' });
    expect(nextSort({ ...sort, direction: 'desc' }, column('name'))).toEqual(sort);
  });

  it('starts a text or media type column A–Z', () => {
    expect(nextSort(DEFAULT_SORT, column('description'))).toEqual({
      key: 'description',
      direction: 'asc',
    });
    expect(nextSort(DEFAULT_SORT, column('type'))).toEqual({ key: 'type', direction: 'asc' });
  });

  it('starts a date column newest first', () => {
    expect(nextSort(DEFAULT_SORT, column('created'))).toEqual({
      key: 'created',
      direction: 'desc',
    });
  });
});
