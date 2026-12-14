import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY_FILTER } from '../media/filtering';
import { MediaFilter } from './media-filter';

describe('MediaFilter', () => {
  let fixture: ComponentFixture<MediaFilter>;
  let host: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(MediaFilter);
    host = fixture.nativeElement;
    await fixture.whenStable();
  });

  const input = (id: string) => host.querySelector<HTMLInputElement | HTMLSelectElement>(`#${id}`)!;
  const button = (label: string) =>
    Array.from(host.querySelectorAll('button')).find((b) => b.textContent?.trim() === label)!;

  /** Sets field values like a user would: each change fires `input` (text, date) or `change` (select). */
  async function fill(values: Record<string, string>): Promise<void> {
    for (const [id, value] of Object.entries(values)) {
      const field = input(id);
      field.value = value;
      field.dispatchEvent(
        new Event(field instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }),
      );
    }
    await fixture.whenStable();
  }

  it('is collapsed by default', () => {
    expect(host.querySelector('details')?.open).toBe(false);
    expect(host.querySelector('summary')?.textContent?.trim()).toBe('Filters');
  });

  it('offers all media types plus "All types"', () => {
    const options = Array.from(host.querySelectorAll('#filter-type option'), (o) =>
      o.textContent?.trim(),
    );
    expect(options).toEqual(['All types', 'Image', 'Video', 'Audio', 'Text', 'File']);
  });

  it('labels every input', () => {
    for (const control of Array.from(host.querySelectorAll('input, select'))) {
      expect(host.querySelector(`label[for="${control.id}"]`), control.id).not.toBeNull();
    }
  });

  it('has no submit button: changes apply immediately', async () => {
    expect(host.querySelector('button[type="submit"]')).toBeNull();

    await fill({ 'filter-query': 'lake' });

    expect(fixture.componentInstance.filter().query).toBe('lake');
  });

  it('applies all fields', async () => {
    await fill({
      'filter-query': 'lake',
      'filter-type': 'image',
      'filter-created-from': '2026-01-01',
      'filter-created-to': '2026-06-30',
      'filter-modified-from': '2026-02-01',
      'filter-modified-to': '',
    });

    expect(fixture.componentInstance.filter()).toEqual({
      query: 'lake',
      type: 'image',
      created: { from: '2026-01-01', to: '2026-06-30' },
      modified: { from: '2026-02-01', to: '' },
    });
  });

  it('shows how many filters are active', async () => {
    await fill({ 'filter-query': 'lake', 'filter-type': 'video' });

    expect(host.querySelector('.filters__count')?.textContent?.trim()).toBe('2 active');
    expect(host.querySelector('details')?.classList).toContain('filters--active');
  });

  it('clears the form and the applied filter with "Clear"', async () => {
    await fill({ 'filter-query': 'lake', 'filter-created-from': '2026-01-01' });

    button('Clear').click();
    await fixture.whenStable();

    expect(fixture.componentInstance.filter()).toEqual(EMPTY_FILTER);
    expect(input('filter-query').value).toBe('');
    expect(input('filter-created-from').value).toBe('');
    expect(host.querySelector('.filters__count')).toBeNull();
  });

  it('does not emit a new filter when nothing changed', async () => {
    await fill({ 'filter-type': 'audio' });
    const applied = fixture.componentInstance.filter();

    input('filter-type').dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();

    expect(fixture.componentInstance.filter()).toBe(applied);
  });

  it('shows a filter set from outside in the form', async () => {
    fixture.componentRef.setInput('filter', {
      ...EMPTY_FILTER,
      query: 'notes',
      type: 'audio',
    });
    await fixture.whenStable();

    expect(input('filter-query').value).toBe('notes');
    expect(input('filter-type').value).toBe('audio');
  });
});
