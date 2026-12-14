import { entryOfType } from '../../testing/entries';
import { EMPTY_FILTER, EntryFilter, activeFilterCount, filterEntries } from './filtering';
import { MediaEntry } from './media-entry';

const ids = (entries: readonly MediaEntry[]) => entries.map((entry) => entry.id);

// Timestamps at noon UTC fall on the same calendar day in every time zone from UTC−11 to UTC+11.
const lake = entryOfType('image', {
  id: 'lake',
  name: 'Alpine lake',
  description: 'Landscape for the summer campaign',
  createdAt: '2026-06-03T12:00:00Z',
  modifiedAt: '2026-06-05T12:00:00Z',
});
const notes = entryOfType('audio', {
  id: 'notes',
  name: 'Meeting notes',
  description: 'Recorded summary of the planning meeting',
  createdAt: '2026-12-12T12:00:00Z',
  modifiedAt: '2026-12-12T12:00:00Z',
});
const report = entryOfType('file', {
  id: 'report',
  name: 'Quarterly report',
  description: 'Usage figures für the board', // accented on purpose
  createdAt: '2026-10-08T12:00:00Z',
  modifiedAt: '2026-10-09T12:00:00Z',
});
const entries = [lake, notes, report];

function filter(overrides: Partial<EntryFilter>): EntryFilter {
  return { ...EMPTY_FILTER, ...overrides };
}

describe('activeFilterCount', () => {
  it('is 0 for the empty filter and for whitespace-only search', () => {
    expect(activeFilterCount(EMPTY_FILTER)).toBe(0);
    expect(activeFilterCount(filter({ query: '   ' }))).toBe(0);
  });

  it('counts search, type and each date bound', () => {
    expect(
      activeFilterCount({
        query: 'lake',
        type: 'image',
        created: { from: '2026-01-01', to: '' },
        modified: { from: '2026-01-01', to: '2026-12-31' },
      }),
    ).toBe(5);
  });
});

describe('filterEntries', () => {
  it('returns all entries for the empty filter', () => {
    expect(filterEntries(entries, EMPTY_FILTER)).toBe(entries);
  });

  describe('search', () => {
    it('matches the name or the description', () => {
      expect(ids(filterEntries(entries, filter({ query: 'lake' })))).toEqual(['lake']);
      expect(ids(filterEntries(entries, filter({ query: 'planning' })))).toEqual(['notes']);
    });

    it('ignores case and accents', () => {
      expect(ids(filterEntries(entries, filter({ query: 'MEETING' })))).toEqual(['notes']);
      expect(ids(filterEntries(entries, filter({ query: 'fur' })))).toEqual(['report']);
    });

    it('requires every word, in any order and across name and description', () => {
      expect(ids(filterEntries(entries, filter({ query: 'summer alpine' })))).toEqual(['lake']);
      expect(ids(filterEntries(entries, filter({ query: 'alpine planning' })))).toEqual([]);
    });
  });

  it('filters by media type', () => {
    expect(ids(filterEntries(entries, filter({ type: 'audio' })))).toEqual(['notes']);
  });

  describe('date ranges', () => {
    it('includes both the from and the to day', () => {
      const created = { from: '2026-06-03', to: '2026-10-08' };
      expect(ids(filterEntries(entries, filter({ created })))).toEqual(['lake', 'report']);
    });

    it('supports open ranges', () => {
      expect(
        ids(filterEntries(entries, filter({ modified: { from: '2026-10-09', to: '' } }))),
      ).toEqual(['notes', 'report']);
      expect(
        ids(filterEntries(entries, filter({ modified: { from: '', to: '2026-06-05' } }))),
      ).toEqual(['lake']);
    });

    it('filters created and modified independently', () => {
      const result = filterEntries(
        entries,
        filter({
          created: { from: '2026-06-01', to: '' },
          modified: { from: '', to: '2026-10-31' },
        }),
      );
      expect(ids(result)).toEqual(['lake', 'report']);
    });

    it('returns nothing when from is after to', () => {
      const created = { from: '2026-12-31', to: '2026-01-01' };
      expect(filterEntries(entries, filter({ created }))).toEqual([]);
    });
  });

  it('combines all criteria', () => {
    const result = filterEntries(
      entries,
      filter({ query: 'report', type: 'file', created: { from: '2026-10-01', to: '' } }),
    );
    expect(ids(result)).toEqual(['report']);
    expect(filterEntries(entries, filter({ query: 'report', type: 'image' }))).toEqual([]);
  });
});
