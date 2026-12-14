import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MediaTable } from './media-table/media-table';
import { MediaViewer } from './media-viewer/media-viewer';
import { MediaEntry } from './media/media-entry';
import { MOCK_ENTRIES } from './media/mock-entries';

@Component({
  selector: 'app-root',
  imports: [MediaTable, MediaViewer],
  template: `
    <main class="page">
      <header class="page__header">
        <h1>Media library</h1>
        <p>{{ entries.length }} entries</p>
      </header>
      <app-media-table caption="Media library" [entries]="entries" (view)="selected.set($event)" />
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
      margin-block-end: 1rem;
    }
    h1 {
      margin: 0;
      font-size: 1.5rem;
    }
    p {
      margin: 0;
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly entries = MOCK_ENTRIES;
  protected readonly selected = signal<MediaEntry | null>(null);
}
