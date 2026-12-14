import { Media, MediaEntry, MediaType } from '../app/media/media-entry';

const MEDIA: { [T in MediaType]: Extract<Media, { type: T }> } = {
  image: { type: 'image', src: 'img/full.jpg', thumbnailSrc: 'img/thumb.jpg', alt: 'A lake' },
  video: { type: 'video', src: 'vid/clip.mp4', posterSrc: 'vid/poster.jpg', durationSeconds: 75 },
  audio: { type: 'audio', src: 'aud/voice.m4a', durationSeconds: 6.3 },
  text: { type: 'text', content: 'First paragraph.\n\nSecond paragraph.' },
  file: {
    type: 'file',
    src: 'files/report.pdf',
    fileName: 'report.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 15_660,
  },
};

/** A test entry with the given media type, optionally overriding fields. */
export function entryOfType(type: MediaType, overrides: Partial<MediaEntry> = {}): MediaEntry {
  return {
    id: `TEST-${type}`,
    name: `Test ${type}`,
    description: `Description of the ${type}`,
    createdAt: '2026-06-03T12:00:00Z',
    modifiedAt: '2026-06-05T12:00:00Z',
    media: MEDIA[type],
    ...overrides,
  };
}

export const ALL_MEDIA_TYPES: readonly MediaType[] = ['image', 'video', 'audio', 'text', 'file'];
