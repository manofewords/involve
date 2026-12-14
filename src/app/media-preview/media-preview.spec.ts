import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MediaEntry, MediaType } from '../media/media-entry';
import { entryOfType } from '../../testing/entries';
import { MediaPreview } from './media-preview';

describe('MediaPreview', () => {
  async function render(entry: MediaEntry): Promise<ComponentFixture<MediaPreview>> {
    const fixture = TestBed.createComponent(MediaPreview);
    fixture.componentRef.setInput('entry', entry);
    await fixture.whenStable();
    return fixture;
  }

  function query<T extends Element>(fixture: ComponentFixture<MediaPreview>, selector: string): T {
    const element = (fixture.nativeElement as HTMLElement).querySelector<T>(selector);
    expect(element, `expected ${selector}`).not.toBeNull();
    return element!;
  }

  it('shows an image as a thumbnail button', async () => {
    const fixture = await render(entryOfType('image', { name: 'Lake' }));

    const button = query<HTMLButtonElement>(fixture, 'button.preview--image');
    expect(button.getAttribute('aria-label')).toBe('View image: Lake');
    const img = query<HTMLImageElement>(fixture, 'img');
    expect(img.getAttribute('src')).toBe('img/thumb.jpg');
    // The button carries the accessible name, so the image itself is decorative.
    expect(img.getAttribute('alt')).toBe('');
    expect(img.getAttribute('loading')).toBe('lazy');
  });

  it('shows a video as its poster with a play button and duration', async () => {
    const fixture = await render(entryOfType('video', { name: 'Clip' }));

    const button = query<HTMLButtonElement>(fixture, 'button.preview--video');
    expect(button.getAttribute('aria-label')).toBe('Play video: Clip');
    expect(query(fixture, 'img').getAttribute('src')).toBe('vid/poster.jpg');
    expect(query(fixture, '.preview__play')).toBeTruthy();
    expect(query(fixture, '.preview__duration').textContent).toBe('1:15');
  });

  it('shows audio as a play button with duration', async () => {
    const fixture = await render(entryOfType('audio', { name: 'Voice' }));

    const button = query<HTMLButtonElement>(fixture, 'button.preview--audio');
    expect(button.getAttribute('aria-label')).toBe('Play audio: Voice');
    expect(query(fixture, '.preview__play')).toBeTruthy();
    expect(query(fixture, '.preview__duration').textContent).toBe('0:06');
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
  });

  it('shows text as an excerpt button', async () => {
    const fixture = await render(entryOfType('text', { name: 'Notes' }));

    const button = query<HTMLButtonElement>(fixture, 'button.preview--text');
    expect(button.getAttribute('aria-label')).toBe('Read text: Notes');
    expect(query(fixture, '.preview__excerpt').textContent).toContain('First paragraph.');
  });

  it('shows a file as a download link with extension and size', async () => {
    const fixture = await render(entryOfType('file'));

    const link = query<HTMLAnchorElement>(fixture, 'a.preview--file');
    expect(link.getAttribute('href')).toBe('files/report.pdf');
    expect(link.getAttribute('download')).toBe('report.pdf');
    expect(link.getAttribute('aria-label')).toBe('Download report.pdf, 15 KB');
    expect(query(fixture, '.preview__extension').textContent).toBe('PDF');
    expect(query(fixture, '.preview__size').textContent).toBe('15 KB');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it.each<MediaType>(['image', 'video', 'audio', 'text'])(
    'emits view when the %s preview is clicked',
    async (type) => {
      const fixture = await render(entryOfType(type));
      const view = vi.fn();
      fixture.componentInstance.view.subscribe(view);

      query<HTMLButtonElement>(fixture, 'button').click();

      expect(view).toHaveBeenCalledTimes(1);
    },
  );
});
