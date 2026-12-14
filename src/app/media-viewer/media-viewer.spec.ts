import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MediaEntry } from '../media/media-entry';
import { installDialogPolyfill } from '../../testing/dialog';
import { entryOfType } from '../../testing/entries';
import { MediaViewer } from './media-viewer';

describe('MediaViewer', () => {
  let fixture: ComponentFixture<MediaViewer>;
  let host: HTMLElement;

  beforeAll(() => installDialogPolyfill());

  beforeEach(async () => {
    fixture = TestBed.createComponent(MediaViewer);
    host = fixture.nativeElement;
    await fixture.whenStable();
  });

  async function show(entry: MediaEntry | null): Promise<void> {
    fixture.componentRef.setInput('entry', entry);
    await fixture.whenStable();
  }

  const dialog = () => host.querySelector('dialog')!;

  it('is closed and empty without an entry', () => {
    expect(dialog().open).toBe(false);
    expect(dialog().children).toHaveLength(0);
  });

  it('opens as a modal with the entry name as its title', async () => {
    await show(entryOfType('image', { name: 'Lake' }));

    expect(dialog().open).toBe(true);
    expect(host.querySelector('#viewer-title')?.textContent).toBe('Lake');
    expect(dialog().getAttribute('aria-labelledby')).toBe('viewer-title');
  });

  it('shows an image in full size with its alt text', async () => {
    await show(entryOfType('image'));
    const img = host.querySelector('img.viewer__image');
    expect(img?.getAttribute('src')).toBe('img/full.jpg');
    expect(img?.getAttribute('alt')).toBe('A lake');
  });

  it('shows a video player that starts playing', async () => {
    await show(entryOfType('video'));
    const video = host.querySelector<HTMLVideoElement>('video')!;
    expect(video.getAttribute('src')).toBe('vid/clip.mp4');
    expect(video.getAttribute('poster')).toBe('vid/poster.jpg');
    expect(video.hasAttribute('controls')).toBe(true);
    expect(video.hasAttribute('autoplay')).toBe(true);
  });

  it('shows an audio player that starts playing', async () => {
    await show(entryOfType('audio'));
    const audio = host.querySelector<HTMLAudioElement>('audio')!;
    expect(audio.getAttribute('src')).toBe('aud/voice.m4a');
    expect(audio.hasAttribute('controls')).toBe(true);
    expect(audio.hasAttribute('autoplay')).toBe(true);
  });

  it('shows the full text split into paragraphs', async () => {
    await show(entryOfType('text'));
    const paragraphs = Array.from(host.querySelectorAll('.viewer__text p'), (p) => p.textContent);
    expect(paragraphs).toEqual(['First paragraph.', 'Second paragraph.']);
  });

  it('closes and emits closed when the close button is clicked', async () => {
    await show(entryOfType('video'));
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);

    host.querySelector<HTMLButtonElement>('.viewer__close')!.click();

    expect(dialog().open).toBe(false);
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('closes on a click on the backdrop, but not on the content', async () => {
    await show(entryOfType('image'));

    host.querySelector<HTMLElement>('.viewer__content')!.click();
    expect(dialog().open).toBe(true);

    dialog().click();
    expect(dialog().open).toBe(false);
  });

  it('closes and removes the media when the entry is cleared', async () => {
    await show(entryOfType('video'));
    await show(null);

    expect(dialog().open).toBe(false);
    expect(host.querySelector('video')).toBeNull();
  });
});
