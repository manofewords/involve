import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { fileExtension, formatDuration, formatFileSize } from '../media/format';
import { MediaEntry } from '../media/media-entry';

/**
 * Compact, type-specific preview of an entry for the table cell.
 * Images, videos, audio and text open the viewer (`view` output). Files are a plain download link.
 */
@Component({
  selector: 'app-media-preview',
  templateUrl: './media-preview.html',
  styleUrl: './media-preview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaPreview {
  readonly entry = input.required<MediaEntry>();
  readonly view = output<void>();

  protected readonly media = computed(() => this.entry().media);

  protected readonly formatDuration = formatDuration;
  protected readonly formatFileSize = formatFileSize;
  protected readonly fileExtension = fileExtension;
}
