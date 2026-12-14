import { MediaEntry, MediaType } from './media-entry';

/** An inclusive range of calendar days in the user's time zone, as `YYYY-MM-DD`. Empty = open. */
export interface DateRange {
  readonly from: string;
  readonly to: string;
}

export interface EntryFilter {
  /** Words to find in name or description. Every word must match. */
  readonly query: string;
  /** Media type, or empty for all types. */
  readonly type: MediaType | '';
  readonly created: DateRange;
  readonly modified: DateRange;
}

export const EMPTY_FILTER: EntryFilter = {
  query: '',
  type: '',
  created: { from: '', to: '' },
  modified: { from: '', to: '' },
};

/** Number of active criteria; each bound of a date range counts once. */
export function activeFilterCount(filter: EntryFilter): number {
  return [
    filter.query.trim(),
    filter.type,
    filter.created.from,
    filter.created.to,
    filter.modified.from,
    filter.modified.to,
  ].filter(Boolean).length;
}

/** Lower case without accents, so "Ärger" matches "arger". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/** Start of the given `YYYY-MM-DD` day in local time, in milliseconds. */
function startOfDay(day: string): number {
  return new Date(`${day}T00:00:00`).getTime();
}

function inRange(isoTimestamp: string, range: DateRange): boolean {
  const time = Date.parse(isoTimestamp);
  if (range.from && time < startOfDay(range.from)) {
    return false;
  }
  if (range.to) {
    // `to` is inclusive: anything before the start of the following day.
    const endExclusive = new Date(`${range.to}T00:00:00`);
    endExclusive.setDate(endExclusive.getDate() + 1);
    if (time >= endExclusive.getTime()) {
      return false;
    }
  }
  return true;
}

/** Returns the entries that match every active criterion of the filter. */
export function filterEntries(
  entries: readonly MediaEntry[],
  filter: EntryFilter,
): readonly MediaEntry[] {
  if (activeFilterCount(filter) === 0) {
    return entries;
  }
  const words = normalize(filter.query).split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    if (filter.type && entry.media.type !== filter.type) {
      return false;
    }
    if (!inRange(entry.createdAt, filter.created) || !inRange(entry.modifiedAt, filter.modified)) {
      return false;
    }
    const haystack = normalize(`${entry.name} ${entry.description}`);
    return words.every((word) => haystack.includes(word));
  });
}
