import { TestBed } from '@angular/core/testing';
import { installDialogPolyfill } from '../testing/dialog';
import { App } from './app';
import { MOCK_ENTRIES } from './media/mock-entries';

describe('App', () => {
  beforeAll(() => installDialogPolyfill());

  it('lists all mock entries, most recently modified first', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const ids = Array.from(
      fixture.nativeElement.querySelectorAll('tbody td[data-column="id"]'),
      (td: Element) => td.textContent?.trim(),
    );
    const expected = [...MOCK_ENTRIES]
      .sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt))
      .map((entry) => entry.id);
    expect(ids).toEqual(expected);
  });

  it('opens the viewer for the clicked entry and clears it on close', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const dialog = host.querySelector('dialog')!;

    const row = host.querySelector('tbody tr:has(.preview--video)')!;
    const name = row.querySelector('[data-column="name"]')!.textContent?.trim();
    row.querySelector<HTMLButtonElement>('.preview--video')!.click();
    await fixture.whenStable();

    expect(dialog.open).toBe(true);
    expect(host.querySelector('#viewer-title')?.textContent).toBe(name);

    dialog.close();
    await fixture.whenStable();

    expect(host.querySelector('video')).toBeNull();
  });
});
