import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MediaFilter } from './media-filter/media-filter';
import { MediaTable } from './media-table/media-table';
import { MediaViewer } from './media-viewer/media-viewer';
import { EMPTY_FILTER, activeFilterCount, filterEntries } from './media/filtering';
import { MediaEntry } from './media/media-entry';
import { MOCK_ENTRIES } from './media/mock-entries';

@Component({
  selector: 'app-root',
  imports: [MediaFilter, MediaTable, MediaViewer],
  template: `
    <main class="page">
      <header class="page__header">
        <h1>Media library</h1>
        <!-- Announced to screen readers when a filter changes the result. -->
        <p class="page__count" aria-live="polite">
          @if (isFiltered()) {
            {{ visibleEntries().length }} of {{ entries.length }} entries
          } @else {
            {{ entries.length }} entries
          }
        </p>
      </header>
      <app-media-filter class="page__filter" [(filter)]="filter" />
      <app-media-table
        caption="Media library"
        [entries]="visibleEntries()"
        [emptyMessage]="isFiltered() ? 'No entries match the filters.' : 'No entries yet.'"
        (view)="selected.set($event)"
      />
      <app-media-viewer [entry]="selected()" (closed)="selected.set(null)" />
    </main>
  `,
  styles: `
    .page {
      max-width: 90rem;
      margin: 0 auto;
      padding: 1rem;
    }
    .page__header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 1rem;
      margin-block-end: 1rem;
    }
    .page__filter {
      margin-block-end: 1rem;
    }
    h1 {
      margin: 0;
      font-size: 1.5rem;
    }
    .page__count {
      margin: 0;
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly entries = MOCK_ENTRIES;
  protected readonly filter = signal(EMPTY_FILTER);
  protected readonly isFiltered = computed(() => activeFilterCount(this.filter()) > 0);
  protected readonly visibleEntries = computed(() => filterEntries(this.entries, this.filter()));
  protected readonly selected = signal<MediaEntry | null>(null);
}
