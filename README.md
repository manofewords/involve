# Involve – Media Datatable

Technical assignment for involve.ch: an Angular table that shows entries with different content types (images, videos, audio, text, files), each rendered in a way that makes sense for its type.

> **Working draft.** The library research and notes below are a planning aid. The final submission README must fit on one page, so this will be cut down to: how to start, decisions and why, what was left out and what comes next.

## Getting started

Requirements: Node.js ^22.22.3, ^24.15.0 or >=26 (tested with Node 24.21, npm 11.19). With nvm, run `nvm use` to pick up the version from `.nvmrc`.

```bash
npm install
npm start          # dev server on http://localhost:4200
npm run build      # production build into dist/
npm test           # unit tests (Vitest)
```

Generated with Angular CLI 22.3.1 (Angular 22.3, standalone components, SCSS, no SSR, no routing). No dependencies beyond Angular itself.

## What's built

A media library of 13 mock entries (images, videos, audio, text, files) in one semantic `<table>`. From 64rem up it is a regular table; below that, CSS turns each row into a card. The markup is identical in both layouts.

| Column | Type | Shown as | Sorting |
|---|---|---|---|
| ID | `id` | monospace code | – |
| Name | `text` (emphasis) | bold; card title on small screens | A–Z |
| Description | `text` | muted text | A–Z |
| Created, Modified | `date` | `<time datetime>`, e.g. "3 Jun 2026, 10:15"; labelled in the card layout | chronological |
| Type | `mediaType` | coloured badge | A–Z by label |
| Preview | `preview` | per media type, see below | – |

**Sorting:** by default by Modified, newest first. The whole header cell is a button; arrows show the current direction, and `aria-sort` plus the table caption announce it to screen readers. A click on the active column flips the direction; a new column starts A–Z for text and newest first for dates. Text compares case- and accent-insensitive with numbers by value ("Notes 9" before "Notes 10"). On small screens, the same header row turns into a "Sort by" bar of chips via CSS. Sorting is a pure function (`sorting.ts`) behind a `computed()`, and the sort state is a `model()`, so a parent could persist it (e.g. in the URL).

**Filtering:** a collapsible section (native `<details>`) above the table with a search field (name and description; every word must match, case- and accent-insensitive), a media type select, and a from/to date range each for Created and Modified (whole days, inclusive, in the user's time zone). Filters apply as you type, since all data is local and small (with a backend, I'd debounce the search); "Clear" resets the form and the filter. While filters are applied, the section header shows "N active" and gets an accent border (visible also when collapsed), the page header shows "x of y entries" (`aria-live`, so screen readers hear the new count), and an empty result says "No entries match the filters." The form is a plain `<form>`: one `input`/`change` listener reads it with `FormData`, so no form library is needed. Filtering is a pure function (`media/filtering.ts`) in a `computed()`, applied before sorting.

**Previews** all have the same size (6×4rem), so rows line up:
- **Image:** thumbnail (separate small file, lazy-loaded) → opens the full image.
- **Video:** poster with play button and duration → opens a video player.
- **Audio:** play button with duration → opens an audio player.
- **Text:** tiny page with the first lines → opens the full text.
- **File:** extension and size, as a plain download link (no overlay: there is nothing to preview in the browser for CSV/JSON, and PDFs open fine natively).

**Viewer overlay:** native `<dialog>` with `showModal()`. Escape, close button and backdrop click close it; focus returns to the preview that opened it. Media elements only exist while it is open, so playback stops on close.

**Code structure** (`src/app`):
- `media/`: types (`MediaEntry`, a discriminated union per media type), mock data, formatting helpers
- `media-table/`: the table, its column definitions (`columns.ts`) and sorting (`sorting.ts`); cells render and sort by column *type*, so columns are configuration
- `media-preview/`: the type-specific preview in the table cell
- `media-filter/`: the collapsible filter form
- `media-viewer/`: the `<dialog>` overlay

**Mock media** is local in `public/media` (≈ 500 KB), generated on macOS with `scripts/generate-media.swift` (images, videos, PDF) and `scripts/generate-audio.sh` (text-to-speech), so the app works offline and there are no licensing questions.

**Tests** (92, Vitest + jsdom): every media type in the preview and the viewer, every column type, sorting (default, per column type, clicking headers, `aria-sort`), filtering (each criterion, inclusive date ranges, live updates, clear, "x of y"), the formatting helpers, opening/closing the viewer, and both layouts. jsdom has a fixed viewport and ignores media queries, so the small-screen test copies the rules from the `@media` block into the page and checks the computed styles (`table`/`table-row` vs `block`/`grid`, header row as sort bar, same markup). That checks the CSS contract, not pixels: visual checks would need browser tests (Playwright), which means a new dev dependency.

**Left out for now:** keeping filter and sort in the URL (shareable, survives reload), validating that a range's from is before its to (now it simply matches nothing), multi-column sorting, column show/hide/reorder, paging, editing or deleting entries, dark mode, i18n (dates use the browser's time zone with an English format).

## My thoughts on the assignment

- **The spec is intentionally loose.** As a product ticket it would not pass grooming: columns, data source, actions and mobile behaviour are all left open. So the work is about making and explaining sensible decisions.
- **No paging, no infinite scrolling.** Data is mocked locally, so the whole dataset is in memory. Paging (desktop) or infinite scrolling (more common on mobile) only matter once a backend returns a lot of data; I'd name them as a next step.
- **Table on large screens, list on small screens.** Same data, layout adapted to the viewport.
- **Filtering and sorting** are the baseline features of a datatable. View options (show/hide columns, reorder columns) are nice to have.
- **Media columns show a preview only:** a thumbnail for images, a play button for video and audio. Clicking opens the image, video or audio player in an overlay.
- **Library or custom?** Use a free, maintained library that supports the current Angular version and all screen sizes, if one fits. Otherwise build it with one HTML markup for all screen sizes and switch from table to list with CSS only.

## Datatable libraries (research, Dec 2026)

Only free and maintained options are compared. Versions, licences and dates are from npm on 2026-12-14.

| Library | Angular 22 | Small screens | Sorting | Filtering | Show/hide cols | Reorder cols | Licence | Maintenance |
|---|---|---|---|---|---|---|---|---|
| **Angular Material table** (`@angular/material` 22.3, incl. unstyled CDK table) | ✅ same release train | DIY via CSS (own markup, native `<table>` possible) | ✅ `MatSort` | ⚠️ simple global text filter, rest DIY | ⚠️ DIY (`displayedColumns`) | ⚠️ DIY with CDK drag-drop | MIT | Very active (Angular team), ~3.4M dl/week |
| **AG Grid Community** (`ag-grid-angular` 37) | ✅ (≥21) | ⚠️ horizontal scroll, no list mode; own div-based DOM | ✅ | ✅ text/number/date (set filter is Enterprise) | ✅ via API | ✅ drag headers (column tool panel is Enterprise) | MIT (Enterprise paid) | Very active, ~690k dl/week |
| **TanStack Table** (`@tanstack/angular-table` 9.3, headless) | ✅ (≥19) | ✅ you own the markup | ✅ | ✅ column + global | ✅ state only | ✅ state only | MIT | Active, ~120k dl/week; Angular adapter younger than React's |
| **NG-ZORRO** `nz-table` (`ng-zorro-antd` 22.2) | ✅ | ⚠️ horizontal scroll | ✅ | ✅ header dropdown filters | ⚠️ DIY | ❌ (DIY with CDK) | MIT | Active, ~270k dl/week; pulls in Ant Design look |
| **ngx-datatable** (`@siemens/ngx-datatable` 27.2, maintained fork of `@swimlane/ngx-datatable`) | ✅ | ⚠️ flex layout + row detail, no list mode | ✅ | ⚠️ DIY (examples) | ⚠️ DIY | ✅ drag headers | MIT | Active fork (Siemens); original swimlane package also still updated |

**Excluded:**
- **PrimeNG** has a very complete `p-table`, but since v22 it is under the commercial *PrimeUI* licence (free "Community" tier only for small orgs, licence key required). Not "free" for an employer; the OSS fork (open-prime) is too new to rely on.
- **Kendo UI, Syncfusion, DevExtreme, Handsontable:** commercial.
- **ngx-easy-table:** last release 2024, no longer maintained.

**Takeaway:** no library gives a real table-to-list switch on small screens out of the box.

## Building it ourselves

### Why not a library?

- **The responsive part is ours either way.** The full grids (AG Grid, ngx-datatable) draw their own DOM and fight a list layout. The thin ones (Material/CDK table, TanStack) leave the layout to us.
- **What the thin ones would save is small.** With a plain `<table>`, `@for` over a column list and signals, sorting and filtering are one `computed()` each (~50 lines). The CDK table adds its own concepts (`matColumnDef`, `*matHeaderRowDef`, data source) for little gain, and Material styling would mostly be overridden for the list view. TanStack pays off for large grids (multi-sort, faceted filters), not here, and its Angular adapter is still young.
- **Fewer dependencies, full control of the markup, every line explainable.** That fits "lieber wenig und durchdacht".
- **The scope makes it clearer still.** Sorting and filtering only, no column show/hide/reorder. The main selling point of AG Grid and ngx-datatable (column management) is not needed, and with no drag-and-drop there is nothing left that would need `@angular/cdk`.

### Media overlay: native `<dialog>` instead of a library

`<dialog>` with `showModal()` is supported in all current browsers and covers what an overlay library would give us: it sits in the top layer, makes the rest of the page inert (keyboard focus stays inside), closes on Esc, returns focus to the trigger on close, and has a `::backdrop` for styling. The few extras are a handful of lines: pause video/audio on close, lock page scroll (`body:has(dialog[open]) { overflow: hidden }`), close on backdrop click.

### Approach and estimate

One semantic `<table>`, the same markup on all screen sizes. Below a breakpoint, CSS turns rows into cards (`display: block` on `tr`/`td`, hide `thead`, labels via `td::before { content: attr(data-label) }`). Explicit ARIA roles keep screen readers working once `display` changes.

| Feature | Effort |
|---|---|
| Table + responsive list via CSS, cell rendering per content type | ~0.5 day |
| Sorting + text/type filter with signals (`computed`) | ~0.5 day |
| Media overlay with native `<dialog>` (image/video/audio) | ~0.25 day |
| Accessibility (`aria-sort`, keyboard, labels) + tests | ~0.5–1 day |

**Total ≈ 2 days**, with no UI dependencies beyond Angular itself. Column show/hide (~0.25 day) and reorder (~0.5 day, where CDK drag-drop would be worth adding) are left for later.

## Sources

- npm registry metadata and weekly downloads for each package (queried 2026-12-14)
- [PrimeNG licence file (npm)](https://cdn.jsdelivr.net/npm/primeng@22.1.5/LICENSE.md), [ng-news on PrimeNG licensing](https://dev.to/playfulprogramming-angular/ng-news-2617-primengs-new-licensing-and-a2ui-for-angular-4eik)
- [Siemens ngx-datatable docs](https://siemens-com.gitbook.io/ngx-datatable/)
- [MDN: `<dialog>` element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog)
