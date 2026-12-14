import { MediaEntry } from './media-entry';

/**
 * Local mock data. All files live in `public/media` (see `scripts/generate-media.swift`),
 * so the app works offline and needs no backend.
 */
export const MOCK_ENTRIES: readonly MediaEntry[] = [
  {
    id: 'MED-1001',
    name: 'Alpine lake',
    description: 'Landscape for the summer campaign header, shot from the eastern shore.',
    createdAt: '2026-06-03T08:15:00Z',
    modifiedAt: '2026-06-05T14:40:00Z',
    media: {
      type: 'image',
      src: 'media/alpine-lake.jpg',
      thumbnailSrc: 'media/alpine-lake-thumb.jpg',
      alt: 'Grey mountains and green hills behind a calm blue lake',
    },
  },
  {
    id: 'MED-1002',
    name: 'Product intro',
    description: 'Short animated loop for the onboarding screen.',
    createdAt: '2026-07-11T09:00:00Z',
    modifiedAt: '2026-09-22T16:05:00Z',
    media: {
      type: 'video',
      src: 'media/orbit.mp4',
      posterSrc: 'media/orbit-poster.jpg',
      durationSeconds: 8,
    },
  },
  {
    id: 'MED-1003',
    name: 'Welcome message',
    description: 'Voice-over that greets new users and explains the basics.',
    createdAt: '2026-07-14T10:30:00Z',
    modifiedAt: '2026-07-14T10:30:00Z',
    media: { type: 'audio', src: 'media/welcome-message.m4a', durationSeconds: 6.3 },
  },
  {
    id: 'MED-1004',
    name: 'Release notes 4.2',
    description: 'Changelog for the October release, written for customers.',
    createdAt: '2026-10-01T07:45:00Z',
    modifiedAt: '2026-10-03T12:10:00Z',
    media: {
      type: 'text',
      content:
        'Version 4.2 brings a faster upload flow and a new media library. Uploads now resume ' +
        'automatically after a lost connection, and large videos are processed in the background.\n\n' +
        'The media library shows every file with a preview, so you can find images, videos and ' +
        'documents at a glance. On phones, entries are shown as a compact list.\n\n' +
        'We also fixed an issue where audio files longer than one hour showed a wrong duration.',
    },
  },
  {
    id: 'MED-1005',
    name: 'Quarterly report Q3',
    description: 'Usage figures for the third quarter, shared with the board.',
    createdAt: '2026-10-08T15:20:00Z',
    modifiedAt: '2026-10-09T08:00:00Z',
    media: {
      type: 'file',
      src: 'media/quarterly-report.pdf',
      fileName: 'quarterly-report.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 15_660,
    },
  },
  {
    id: 'MED-1006',
    name: 'Sunset',
    description: 'Evening shot used on the newsletter sign-up page.',
    createdAt: '2026-08-19T18:55:00Z',
    modifiedAt: '2026-08-19T18:55:00Z',
    media: {
      type: 'image',
      src: 'media/sunset.jpg',
      thumbnailSrc: 'media/sunset-thumb.jpg',
      alt: 'Yellow sun setting into a purple and orange sky',
    },
  },
  {
    id: 'MED-1007',
    name: 'Upload statistics',
    description: 'Monthly uploads per media type, exported from the analytics tool.',
    createdAt: '2026-12-01T06:00:00Z',
    modifiedAt: '2026-12-01T06:00:00Z',
    media: {
      type: 'file',
      src: 'media/upload-stats.csv',
      fileName: 'upload-stats.csv',
      mimeType: 'text/csv',
      sizeBytes: 174,
    },
  },
  {
    id: 'MED-1008',
    name: 'Ocean waves',
    description: 'Background video for the landing page hero section.',
    createdAt: '2026-09-02T11:25:00Z',
    modifiedAt: '2026-11-17T09:35:00Z',
    media: {
      type: 'video',
      src: 'media/waves.mp4',
      posterSrc: 'media/waves-poster.jpg',
      durationSeconds: 6,
    },
  },
  {
    id: 'MED-1009',
    name: 'City at night',
    description: 'Skyline with lit windows, candidate for the careers page.',
    createdAt: '2026-11-05T21:10:00Z',
    modifiedAt: '2026-11-06T07:50:00Z',
    media: {
      type: 'image',
      src: 'media/city-night.jpg',
      thumbnailSrc: 'media/city-night-thumb.jpg',
      alt: 'Dark city skyline with yellow lit windows',
    },
  },
  {
    id: 'MED-1010',
    name: 'Meeting notes 12 December',
    description: 'Recorded summary of the planning meeting.',
    createdAt: '2026-12-12T13:00:00Z',
    modifiedAt: '2026-12-12T13:20:00Z',
    media: { type: 'audio', src: 'media/meeting-notes.m4a', durationSeconds: 7.5 },
  },
  {
    id: 'MED-1011',
    name: 'Accessibility guidelines',
    description: 'Internal checklist for alt texts and captions.',
    createdAt: '2026-05-20T09:00:00Z',
    modifiedAt: '2026-11-28T10:15:00Z',
    media: {
      type: 'text',
      content:
        'Every image needs an alt text that describes what matters in context, not just what ' +
        'is visible. Decorative images get an empty alt attribute.\n\n' +
        'Videos with speech need captions. Audio recordings need a transcript.\n\n' +
        'Never rely on colour alone to convey information, and keep a contrast ratio of at ' +
        'least 4.5:1 for body text.',
    },
  },
  {
    id: 'MED-1012',
    name: 'Forest',
    description: 'Illustration for the sustainability report cover.',
    createdAt: '2026-04-14T12:00:00Z',
    modifiedAt: '2026-04-30T15:45:00Z',
    media: {
      type: 'image',
      src: 'media/forest.jpg',
      thumbnailSrc: 'media/forest-thumb.jpg',
      alt: 'Row of green pine trees under a pale sky',
    },
  },
  {
    id: 'MED-1013',
    name: 'Export settings',
    description: 'Default configuration for bulk exports.',
    createdAt: '2026-03-09T08:30:00Z',
    modifiedAt: '2026-10-21T17:00:00Z',
    media: {
      type: 'file',
      src: 'media/export-settings.json',
      fileName: 'export-settings.json',
      mimeType: 'application/json',
      sizeBytes: 149,
    },
  },
];
