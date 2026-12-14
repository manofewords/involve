import { ChangeDetectionStrategy, Component, computed, model } from '@angular/core';
import { EMPTY_FILTER, EntryFilter, activeFilterCount } from '../media/filtering';
import { MEDIA_TYPE_LABELS, MediaType } from '../media/media-entry';

/**
 * Collapsible filter form (native `<details>`). The data is local and small, so every change
 * is applied right away; "Clear" resets the form and the filter.
 */
@Component({
  selector: 'app-media-filter',
  templateUrl: './media-filter.html',
  styleUrl: './media-filter.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaFilter {
  /** The applied filter. */
  readonly filter = model<EntryFilter>(EMPTY_FILTER);

  protected readonly activeCount = computed(() => activeFilterCount(this.filter()));
  protected readonly typeOptions = Object.entries(MEDIA_TYPE_LABELS) as [MediaType, string][];

  /** Reads the whole form, so `input` and `change` events from any field lead to the same result. */
  protected apply(form: HTMLFormElement): void {
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? '');
    const next: EntryFilter = {
      // Not trimmed: the bound input would otherwise drop a space the user just typed.
      query: text('query'),
      type: text('type') as MediaType | '',
      created: { from: text('createdFrom'), to: text('createdTo') },
      modified: { from: text('modifiedFrom'), to: text('modifiedTo') },
    };
    // `input` and `change` both fire for some fields; skip the update if nothing changed.
    if (JSON.stringify(next) !== JSON.stringify(this.filter())) {
      this.filter.set(next);
    }
  }

  protected clear(form: HTMLFormElement): void {
    form.reset();
    this.filter.set(EMPTY_FILTER);
  }
}
