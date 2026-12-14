import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MediaPreview } from '../media-preview/media-preview';
import { MEDIA_TYPE_LABELS, MediaEntry } from '../media/media-entry';
import { Column, MEDIA_COLUMNS } from './columns';

/**
 * Responsive data table. The markup is the same on every screen size: a semantic `<table>`.
 * CSS shows it as a list of cards on small screens and as a regular table from 64rem up.
 */
@Component({
  selector: 'app-media-table',
  imports: [DatePipe, MediaPreview],
  templateUrl: './media-table.html',
  styleUrl: './media-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaTable {
  readonly entries = input.required<readonly MediaEntry[]>();
  readonly columns = input<readonly Column[]>(MEDIA_COLUMNS);
  readonly caption = input('Media entries');

  /** Emitted when the user wants to view an entry's media (not for files, which are downloaded). */
  readonly view = output<MediaEntry>();

  protected readonly mediaTypeLabels = MEDIA_TYPE_LABELS;
}
