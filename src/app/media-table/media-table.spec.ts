import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MediaEntry } from '../media/media-entry';
import { ALL_MEDIA_TYPES, entryOfType } from '../../testing/entries';
import { activateMediaQueries } from '../../testing/viewport';
import { MEDIA_COLUMNS } from './columns';
import { MediaTable } from './media-table';

describe('MediaTable', () => {
  let fixture: ComponentFixture<MediaTable>;
  let host: HTMLElement;
  const entries = ALL_MEDIA_TYPES.map((type) => entryOfType(type));

  async function render(items: readonly MediaEntry[] = entries): Promise<void> {
    fixture = TestBed.createComponent(MediaTable);
    fixture.componentRef.setInput('entries', items);
    await fixture.whenStable();
    host = fixture.nativeElement;
  }

  /** The cell of the first row in the given column. */
  function cell(columnKey: string): HTMLTableCellElement {
    const element = host.querySelector<HTMLTableCellElement>(
      `tbody tr td[data-column="${columnKey}"]`,
    );
    expect(element, `cell ${columnKey}`).not.toBeNull();
    return element!;
  }

  describe('structure', () => {
    beforeEach(() => render());

    it('renders one header per column, in order', () => {
      const headers = Array.from(host.querySelectorAll('thead th'), (th) => th.textContent?.trim());
      expect(headers).toEqual(MEDIA_COLUMNS.map((column) => column.label));
    });

    it('renders one row per entry with one cell per column', () => {
      const rows = host.querySelectorAll('tbody tr');
      expect(rows).toHaveLength(entries.length);
      rows.forEach((row) => expect(row.querySelectorAll('td')).toHaveLength(MEDIA_COLUMNS.length));
    });

    it('labels every cell with its column, which the list layout relies on', () => {
      for (const td of Array.from(host.querySelectorAll<HTMLElement>('tbody td'))) {
        const column = MEDIA_COLUMNS.find((c) => c.key === td.dataset['column']);
        expect(column).toBeDefined();
        expect(td.dataset['label']).toBe(column!.label);
      }
    });

    it('keeps table semantics with explicit ARIA roles', () => {
      expect(host.querySelector('table')?.getAttribute('role')).toBe('table');
      expect(host.querySelectorAll('[role="rowgroup"]')).toHaveLength(2);
      expect(host.querySelectorAll('tbody [role="row"]')).toHaveLength(entries.length);
      expect(host.querySelectorAll('th[role="columnheader"]')).toHaveLength(MEDIA_COLUMNS.length);
      expect(host.querySelectorAll('td[role="cell"]')).toHaveLength(
        entries.length * MEDIA_COLUMNS.length,
      );
    });
  });

  describe('column types', () => {
    beforeEach(() => render([entryOfType('image', { id: 'MED-1', name: 'Lake' })]));

    it('id: monospace code', () => {
      expect(cell('id').classList).toContain('cell--id');
      expect(cell('id').querySelector('code')?.textContent).toBe('MED-1');
    });

    it('text: plain text, with emphasis for the name column', () => {
      expect(cell('name').classList).toContain('cell--text');
      expect(cell('name').querySelector('.cell__text--emphasis')?.textContent).toBe('Lake');
      expect(cell('description').textContent?.trim()).toBe('Description of the image');
      expect(cell('description').querySelector('.cell__text--emphasis')).toBeNull();
    });

    it('date: machine-readable <time> with a formatted date', () => {
      const created = cell('created').querySelector('time');
      expect(created?.getAttribute('datetime')).toBe('2026-06-03T12:00:00Z');
      // Time of day depends on the test machine's time zone, the date does not (noon UTC).
      expect(created?.textContent).toMatch(/^3 Jun 2026, \d{2}:\d{2}$/);
      expect(cell('modified').querySelector('time')?.textContent).toContain('5 Jun 2026');
    });

    it('mediaType: badge with label and type-specific class', () => {
      const badge = cell('type').querySelector('.badge');
      expect(badge?.textContent?.trim()).toBe('Image');
      expect(badge?.classList).toContain('badge--image');
    });

    it('preview: type-specific preview component', () => {
      expect(cell('preview').querySelector('app-media-preview .preview--image')).not.toBeNull();
    });
  });

  it('renders a badge and preview for every media type', async () => {
    await render();
    const rows = Array.from(host.querySelectorAll('tbody tr'));
    ALL_MEDIA_TYPES.forEach((type, index) => {
      expect(rows[index].querySelector(`.badge--${type}`)).not.toBeNull();
      expect(rows[index].querySelector(`.preview--${type}`)).not.toBeNull();
    });
  });

  it('emits view with the entry when a preview is clicked', async () => {
    await render();
    const view = vi.fn();
    fixture.componentInstance.view.subscribe(view);

    host.querySelector<HTMLButtonElement>('.preview--video')!.click();

    expect(view).toHaveBeenCalledWith(entries[1]);
  });

  it('shows an empty state without entries', async () => {
    await render([]);
    const empty = host.querySelector('tbody td.cell--empty');
    expect(empty?.textContent?.trim()).toBe('No entries yet.');
    expect(empty?.getAttribute('colspan')).toBe(String(MEDIA_COLUMNS.length));
  });

  describe('layout', () => {
    beforeEach(() => render());

    it('is a regular table on large screens', () => {
      const row = host.querySelector('tbody tr')!;
      expect(getComputedStyle(host.querySelector('table')!).display).toBe('table');
      expect(getComputedStyle(row).display).toBe('table-row');
      expect(getComputedStyle(row.querySelector('td')!).display).toBe('table-cell');
      expect(getComputedStyle(host.querySelector('thead')!).position).not.toBe('absolute');
    });

    it('is a list of cards on small screens, from the same markup', () => {
      const markup = host.innerHTML;
      const deactivate = activateMediaQueries('64rem');
      try {
        const row = host.querySelector('tbody tr')!;
        expect(getComputedStyle(host.querySelector('table')!).display).toBe('block');
        expect(getComputedStyle(row).display).toBe('grid');
        expect(getComputedStyle(row.querySelector('td')!).display).toBe('block');
        // Headers are hidden visually but stay in the accessibility tree.
        const thead = getComputedStyle(host.querySelector('thead')!);
        expect(thead.position).toBe('absolute');
        expect(thead.display).not.toBe('none');
        expect(host.innerHTML).toBe(markup);
      } finally {
        deactivate();
      }
    });
  });
});
