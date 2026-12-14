/** The kinds of content an entry can hold. Each one is displayed differently. */
export type MediaType = 'image' | 'video' | 'audio' | 'text' | 'file';

export interface ImageMedia {
  readonly type: 'image';
  readonly src: string;
  /** Small version for the table, so the list does not load full-size images. */
  readonly thumbnailSrc: string;
  readonly alt: string;
}

export interface VideoMedia {
  readonly type: 'video';
  readonly src: string;
  readonly posterSrc: string;
  readonly durationSeconds: number;
}

export interface AudioMedia {
  readonly type: 'audio';
  readonly src: string;
  readonly durationSeconds: number;
}

export interface TextMedia {
  readonly type: 'text';
  readonly content: string;
}

export interface FileMedia {
  readonly type: 'file';
  readonly src: string;
  readonly fileName: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
}

export type Media = ImageMedia | VideoMedia | AudioMedia | TextMedia | FileMedia;

/** Media types that open in the viewer overlay. Files are downloaded instead. */
export type ViewableMedia = Exclude<Media, FileMedia>;

export interface MediaEntry {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  /** ISO 8601 timestamp. */
  readonly createdAt: string;
  /** ISO 8601 timestamp. */
  readonly modifiedAt: string;
  readonly media: Media;
}

export const MEDIA_TYPE_LABELS: Readonly<Record<MediaType, string>> = {
  image: 'Image',
  video: 'Video',
  audio: 'Audio',
  text: 'Text',
  file: 'File',
};
