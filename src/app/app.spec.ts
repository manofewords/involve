import { TestBed } from '@angular/core/testing';
import { installDialogPolyfill } from '../testing/dialog';
import { App } from './app';
import { MOCK_ENTRIES } from './media/mock-entries';

describe('App', () => {
  beforeAll(() => installDialogPolyfill());

  it('lists all mock entries', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(MOCK_ENTRIES.length);
  });

  it('opens the viewer for the clicked entry and clears it on close', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const dialog = host.querySelector('dialog')!;

    host.querySelector<HTMLButtonElement>('.preview--video')!.click();
    await fixture.whenStable();

    const firstVideo = MOCK_ENTRIES.find((entry) => entry.media.type === 'video')!;
    expect(dialog.open).toBe(true);
    expect(host.querySelector('#viewer-title')?.textContent).toBe(firstVideo.name);

    dialog.close();
    await fixture.whenStable();

    expect(host.querySelector('video')).toBeNull();
  });
});
