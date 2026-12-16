# Involve – Media Datatable

Angular 22 table of media entries (image, video, audio, text, file), each shown the way that suits its type. No dependencies beyond Angular. Node version in `.nvmrc`.

```bash
npm install && npm start    # tests: npm test
```

## Datatable library vs. building it ourselves?

### Datatable library

| Library (free, MIT)                                                           | Small screens     | Sort / filter        | Hide / reorder columns |
| ----------------------------------------------------------------------------- | ----------------- | -------------------- | ---------------------- |
| Angular Material / CDK table                                                  | own CSS           | ✅ / basic           | DIY                    |
| AG Grid Community                                                             | horizontal scroll | ✅ / ✅              | ✅                     |
| TanStack Table (headless)                                                     | own markup        | ✅ / ✅ (logic only) | ✅ (logic only)        |
| [ngx-datatable](https://siemens-com.gitbook.io/ngx-datatable/) (Siemens fork) | no list mode      | ✅ / DIY             | reorder only           |

Source: npm data, Dec 2026. 

Excluded: PrimeNG ([paid since v22](https://cdn.jsdelivr.net/npm/primeng@22.1.5/LICENSE.md)), other paid grids, ngx-easy-table (stale).

### Building it ourselves

No library switches from table to list, and the thin ones would only save the sort and filter logic. So: fewer dependencies, full control of the markup.

## What's built

- **One markup, two layouts:** a `<table>` from 64rem up, cards below (CSS only).
- **Sorting** via clickable headers, **filtering** as you type (since all data is local).
- **Previews** (thumbnail, play button, text excerpt) open a native `<dialog>`; files download.
- **Mock data** with real local media (see `scripts/`); **tests** for types, sorting, filtering, layouts.

### Data flow

App holds the `filter`, `visibleEntries` and `selected` signals; MediaFilter, MediaTable, MediaPreview and MediaViewer bind to them.

![Data flow: App holds the filter, visibleEntries and selected signals; MediaFilter, MediaTable, MediaPreview and MediaViewer bind to them](docs/data-flow.svg)

## What's next

Deliberately left out:

- **Paging or infinite scrolling** once a backend delivers the data; then filter on the server.
- **Sort and filter in the URL**, so views can be shared and survive a reload.
- **Column hide/reorder** (where CDK drag-drop pays off), date range validation.
- **Browser tests** for the real layouts (jsdom ignores media queries; the test injects them).
