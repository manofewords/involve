import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { MEDIA_TYPE_LABELS, MediaEntry } from '../media/media-entry';

/**
 * Overlay that shows an entry's media in full: image, video player, audio player or the full text.
 *
 * Built on the native `<dialog>` element: `showModal()` puts it in the top layer, makes the rest
 * of the page inert, closes on Escape and returns focus to the button that opened it.
 */
@Component({
  selector: 'app-media-viewer',
  templateUrl: './media-viewer.html',
  styleUrl: './media-viewer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaViewer {
  /** The entry to show. `null` closes the viewer. */
  readonly entry = input<MediaEntry | null>(null);
  /** Emitted when the dialog closes (close button, Escape or backdrop click). */
  readonly closed = output<void>();

  protected readonly mediaTypeLabels = MEDIA_TYPE_LABELS;
  protected readonly media = computed(() => this.entry()?.media ?? null);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.entry() && !dialog.open) {
        dialog.showModal();
      } else if (!this.entry() && dialog.open) {
        dialog.close();
      }
    });
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  /** A click on the dialog element itself (not its content) is a click on the backdrop. */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.close();
    }
  }
}
