# Involve – Media Datatable

Angular 22 table of media entries (image, video, audio, text, file), each shown the way that suits its type. No dependencies beyond Angular. Node version in `.nvmrc`.

```bash
npm install
npm start
npm test
```

## What's built

- **One markup, two layouts:** a `<table>` from 64rem up, cards below (CSS only).
- **Sorting** via clickable headers (newest first by default), **filtering** as you type because currently all the data is local.
- **Previews** (thumbnail, play button, text excerpt) open a native `<dialog>`; files download.
- **Mock data** with real local media (`scripts/`); **tests** for types, sorting, filtering, layouts.

## Datatable libraries

| Library (free, MIT)          | Small screens     | Sort / filter        | Hide / reorder columns |
| ---------------------------- | ----------------- | -------------------- | ---------------------- |
| Angular Material / CDK table | own CSS           | ✅ / basic           | DIY                    |
| AG Grid Community            | horizontal scroll | ✅ / ✅              | ✅                     |
| TanStack Table (headless)    | own markup        | ✅ / ✅ (logic only) | ✅ (logic only)        |
| NG-ZORRO `nz-table`          | horizontal scroll | ✅ / ✅              | DIY                    |
| ngx-datatable (Siemens fork) | no list mode      | ✅ / DIY             | reorder only           |

Excluded: PrimeNG (commercial since v22), other commercial grids, ngx-easy-table (unmaintained).

## Building it ourselves

No library switches from table to list, so the responsive part is ours either way, and the logic the thin ones would save is one `computed()` each for sorting and filtering. Building it means fewer dependencies, full control of the markup and every line explainable.

## What's next

The brief is open on purpose (as a ticket it wouldn't pass grooming). Deliberately left out:

- **Paging or infinite scrolling** once a backend delivers the data; then filter on the server.
- **Sort and filter in the URL**, so views can be shared and survive a reload.
- **Column hide/reorder** (where CDK drag-drop pays off), date range validation.
- **Browser tests** (Playwright) for the real layouts; jsdom only checks the CSS rules.

Sources: npm registry (2026-12-14), [PrimeNG licence](https://cdn.jsdelivr.net/npm/primeng@22.1.5/LICENSE.md), [Siemens ngx-datatable](https://siemens-com.gitbook.io/ngx-datatable/), [MDN `<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog)
